#!/usr/bin/env python3
"""
FHIR Data Query Tool - Local Web Server
Serves the FHIR query interface locally to avoid CORS issues
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import argparse
from pathlib import Path

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Custom HTTP request handler that adds CORS headers"""
    
    def end_headers(self):
        # Add CORS headers to allow cross-origin requests
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('Access-Control-Max-Age', '86400')
        super().end_headers()
    
    def do_OPTIONS(self):
        # Handle preflight requests
        self.send_response(200)
        self.end_headers()
    
    def log_message(self, format, *args):
        # Custom log format
        print(f"[{self.log_date_time_string()}] {format % args}")

def find_free_port(start_port=8000, max_port=8100):
    """Find a free port starting from start_port"""
    for port in range(start_port, max_port):
        try:
            with socketserver.TCPServer(("", port), CORSHTTPRequestHandler) as server:
                return port
        except OSError:
            continue
    raise RuntimeError(f"No free port found between {start_port} and {max_port}")

def main():
    parser = argparse.ArgumentParser(description='FHIR Data Query Tool - Local Web Server')
    parser.add_argument('--port', '-p', type=int, default=8000, 
                       help='Port to run the server on (default: 8000)')
    parser.add_argument('--no-browser', action='store_true', 
                       help='Do not automatically open browser')
    parser.add_argument('--host', default='localhost', 
                       help='Host to bind to (default: localhost)')
    
    args = parser.parse_args()
    
    # Change to the directory containing this script
    script_dir = Path(__file__).parent.absolute()
    os.chdir(script_dir)
    
    # Check if required files exist
    required_files = ['index.html', 'styles.css', 'script.js']
    missing_files = [f for f in required_files if not Path(f).exists()]
    
    if missing_files:
        print(f"❌ Error: Missing required files: {', '.join(missing_files)}")
        print("Please make sure all files are in the same directory as this script.")
        sys.exit(1)
    
    # Find a free port if the specified one is taken
    try:
        port = args.port
        with socketserver.TCPServer((args.host, port), CORSHTTPRequestHandler) as server:
            pass
    except OSError:
        print(f"⚠️  Port {args.port} is already in use. Finding a free port...")
        try:
            port = find_free_port(args.port)
            print(f"✅ Using port {port} instead")
        except RuntimeError as e:
            print(f"❌ {e}")
            sys.exit(1)
    
    # Start the server
    try:
        with socketserver.TCPServer((args.host, port), CORSHTTPRequestHandler) as httpd:
            server_url = f"http://{args.host}:{port}"
            
            print("=" * 60)
            print("🏥 FHIR Data Query Tool - Local Web Server")
            print("=" * 60)
            print(f"📡 Server running at: {server_url}")
            print(f"📁 Serving files from: {script_dir}")
            print("=" * 60)
            print("📋 Available endpoints:")
            print(f"   • Main interface: {server_url}")
            print(f"   • Direct file access: {server_url}/index.html")
            print("=" * 60)
            print("🔧 Features:")
            print("   • CORS headers enabled for FHIR API calls")
            print("   • Modern responsive UI")
            print("   • Support for multiple FHIR servers")
            print("   • JSON and table view modes")
            print("   • Search parameters support")
            print("=" * 60)
            print("🛑 Press Ctrl+C to stop the server")
            print("=" * 60)
            
            # Open browser automatically unless --no-browser is specified
            if not args.no_browser:
                try:
                    webbrowser.open(server_url)
                    print(f"🌐 Opening browser to {server_url}")
                except Exception as e:
                    print(f"⚠️  Could not open browser automatically: {e}")
                    print(f"   Please manually open: {server_url}")
            
            print("\n🚀 Server started successfully!")
            print("   You can now query FHIR data from your browser.")
            
            # Start serving
            httpd.serve_forever()
            
    except KeyboardInterrupt:
        print("\n\n🛑 Server stopped by user")
        print("👋 Thank you for using FHIR Data Query Tool!")
    except Exception as e:
        print(f"\n❌ Server error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
