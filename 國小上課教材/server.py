# -*- coding: utf-8 -*-
"""
動物們的煩惱 — 教學簡報 本地伺服器 & 手機遙控橋接器
使用 Python 標準庫，零額外套件依賴 (Zero Dependency)
"""

import http.server
import socketserver
import socket
import threading
import json
import os
import sys
import time
import webbrowser
import mimetypes
from urllib.parse import urlparse, parse_qs

# Ensure Windows console supports UTF-8 characters
if sys.platform == 'win32':
    try:
        if hasattr(sys.stdout, 'reconfigure'):
            sys.stdout.reconfigure(encoding='utf-8')
            sys.stderr.reconfigure(encoding='utf-8')
    except Exception:
        pass


PORT = 8000
HOST = '0.0.0.0'

# Connected SSE clients
sse_clients = []
sse_lock = threading.Lock()
remote_lock = threading.Lock()
remote_clients = {}

# Current shared state
shared_state = {
    'current': 0,
    'totalSlides': 48,
    'scores': {'squirrel': 0, 'frog': 0, 'crow': 0, 'horse': 0},
    'questionContext': None,
    'activeClients': 0
}

def get_local_ip():
    """獲取本機在局域網 (Wi-Fi/乙太網) 中的 IP 地址"""
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        # 連接一個公共 DNS 不需要實際送出封包，僅用來判定本機路由網卡
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
    except Exception:
        ip = '127.0.0.1'
    finally:
        s.close()
    return ip

def broadcast_event(event_type, data):
    """向所有連接的 SSE 客戶端廣播訊息"""
    payload = json.dumps({'type': event_type, 'data': data, 'time': time.time()}, ensure_ascii=False)
    msg = f"event: message\ndata: {payload}\n\n".encode('utf-8')
    with sse_lock:
        dead_clients = []
        for wfile in sse_clients:
            try:
                wfile.write(msg)
                wfile.flush()
            except Exception:
                dead_clients.append(wfile)
        for dead in dead_clients:
            if dead in sse_clients:
                sse_clients.remove(dead)

def remote_client_count():
    with remote_lock:
        return sum(remote_clients.values())

class RemoteControlHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # 允許跨域與快取控制
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path

        # 1. 取得主機資訊與局域網網址 API
        if path == '/api/info':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            local_ip = get_local_ip()
            info = {
                'ip': local_ip,
                'port': self.server.server_port,
                'remoteUrl': f"http://{local_ip}:{self.server.server_port}/remote.html",
                'presentationUrl': f"http://{local_ip}:{self.server.server_port}/",
                'state': shared_state
            }
            self.wfile.write(json.dumps(info, ensure_ascii=False).encode('utf-8'))
            return

        # 2. Server-Sent Events (SSE) 即時推播串流
        if path == '/api/events':
            query = parse_qs(parsed.query)
            is_remote_request = query.get('role') == ['remote']
            remote_id = query.get('client_id', [None])[0] if is_remote_request else None
            if is_remote_request and (
                not remote_id
                or len(remote_id) != 32
                or any(char not in '0123456789abcdef' for char in remote_id)
            ):
                self.send_error(400, 'Invalid remote client ID')
                return

            if remote_id:
                with remote_lock:
                    remote_clients[remote_id] = remote_clients.get(remote_id, 0) + 1
                    shared_state['activeClients'] = sum(remote_clients.values())

            self.send_response(200)
            self.send_header('Content-Type', 'text/event-stream; charset=utf-8')
            self.send_header('Cache-Control', 'no-cache, no-transform')
            self.send_header('Connection', 'keep-alive')
            self.send_header('X-Accel-Buffering', 'no')
            self.end_headers()

            with sse_lock:
                sse_clients.append(self.wfile)

            # 發送當前狀態做為 initial
            initial_state = dict(shared_state)
            init_msg = json.dumps({'type': 'init', 'data': initial_state}, ensure_ascii=False)
            try:
                self.wfile.write(f"event: message\ndata: {init_msg}\n\n".encode('utf-8'))
                self.wfile.flush()
            except Exception:
                pass

            broadcast_event('client_count', {'count': remote_client_count()})

            # 保持連線直到客戶端中斷
            try:
                while True:
                    time.sleep(15)
                    # 心跳包維持連線
                    try:
                        self.wfile.write(b": ping\n\n")
                        self.wfile.flush()
                    except Exception:
                        break
            finally:
                with sse_lock:
                    if self.wfile in sse_clients:
                        sse_clients.remove(self.wfile)
                if remote_id:
                    with remote_lock:
                        remaining = remote_clients.get(remote_id, 0) - 1
                        if remaining > 0:
                            remote_clients[remote_id] = remaining
                        else:
                            remote_clients.pop(remote_id, None)
                        shared_state['activeClients'] = sum(remote_clients.values())
                    broadcast_event('client_count', {'count': remote_client_count()})
            return

        # 3. 根目錄預設為 index.html
        if path == '/':
            self.path = '/index.html'

        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path

        # 遙控器傳入的控制指令
        if path == '/api/command':
            length = int(self.headers.get('Content-Length', 0))
            body = self.rfile.read(length).decode('utf-8') if length > 0 else '{}'
            try:
                data = json.loads(body)
            except Exception:
                data = {}

            cmd_type = data.get('type')
            cmd_data = data.get('data', {})
            remote_id = self.headers.get('X-Remote-Client')
            if remote_id:
                with remote_lock:
                    is_connected_remote = remote_clients.get(remote_id, 0) > 0
                if not is_connected_remote:
                    self.send_response(403)
                    self.send_header('Content-Type', 'application/json; charset=utf-8')
                    self.end_headers()
                    self.wfile.write(b'{"status":"forbidden","message":"Remote client is not connected."}')
                    return
            else:
                origin_host = urlparse(self.headers.get('Origin', '')).hostname
                if origin_host not in ('localhost', '127.0.0.1', '::1'):
                    self.send_response(403)
                    self.send_header('Content-Type', 'application/json; charset=utf-8')
                    self.end_headers()
                    self.wfile.write(b'{"status":"forbidden","message":"Shared presentation devices are view-only."}')
                    return

            # 同步更新 shared_state
            if cmd_type == 'syncState':
                if 'current' in cmd_data:
                    shared_state['current'] = cmd_data['current']
                if 'totalSlides' in cmd_data:
                    shared_state['totalSlides'] = cmd_data['totalSlides']
                if 'scores' in cmd_data:
                    shared_state['scores'] = cmd_data['scores']
                if 'questionContext' in cmd_data:
                    shared_state['questionContext'] = cmd_data['questionContext']
            elif cmd_type in ('next', 'prev', 'first'):
                current = shared_state['current']
                if cmd_type == 'next':
                    shared_state['current'] = min(current + 1, shared_state['totalSlides'] - 1)
                elif cmd_type == 'prev':
                    shared_state['current'] = max(current - 1, 0)
                else:
                    shared_state['current'] = 0
            elif cmd_type == 'goto':
                index = cmd_data.get('index')
                if isinstance(index, int) and not isinstance(index, bool) and 0 <= index < shared_state['totalSlides']:
                    shared_state['current'] = index
            elif cmd_type == 'adjustScore':
                animal = cmd_data.get('animal')
                delta = cmd_data.get('delta')
                if animal in shared_state['scores'] and isinstance(delta, int) and not isinstance(delta, bool):
                    shared_state['scores'][animal] = max(0, shared_state['scores'][animal] + delta)

            # 廣播指令給所有訂閱者（電腦端與其他手機端）
            broadcast_event(cmd_type, cmd_data)

            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.end_headers()
            self.wfile.write(b'{"status":"ok"}')
            return

        self.send_response(404)
        self.end_headers()

    def log_message(self, format, *args):
        # 隱藏靜態檔案繁雜日誌，只記錄重要 API 調用
        if '/api/' in (args[0] if len(args) > 0 else ''):
            super().log_message(format, *args)

class ThreadedHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def handle_error(self, request, client_address):
        # 忽略手機螢幕鎖定或切換網頁時的正常斷線錯誤
        pass

def find_available_port(start_port=8000, max_tries=20):
    for port in range(start_port, start_port + max_tries):
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
                s.bind(('', port))
                return port
        except OSError:
            continue
    return start_port

def main():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    port = find_available_port(PORT)
    server = ThreadedHTTPServer((HOST, port), RemoteControlHandler)
    local_ip = get_local_ip()

    presentation_url = f"http://localhost:{port}/"
    shared_presentation_url = f"http://{local_ip}:{port}/"
    remote_url = f"http://{local_ip}:{port}/remote.html"

    print("=" * 64)
    print("  [*] 動物們的煩惱 — 手機遙控投影簡報伺服器已啟動！")
    print("=" * 64)
    print(f"  電腦簡報網址： {presentation_url}")
    print(f"  分享觀看網址： {shared_presentation_url}")
    print(f"  手機遙控網址： {remote_url}")
    print("-" * 64)
    print("  提示：")
    print("  1. 分享觀看網址給同一個 Wi-Fi / 熱點中的裝置，即可同步觀看簡報")
    print("  2. 所有連上遙控頁的手機皆可操控簡報")
    print("  3. 若要關閉伺服器，請按鍵盤 Ctrl + C 或直接關閉此視窗")
    print("=" * 64)

    # 在本機電腦自動打開簡報
    threading.Timer(0.8, lambda: webbrowser.open(presentation_url)).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n伺服器已安全停止。")
        server.server_close()

if __name__ == '__main__':
    main()
