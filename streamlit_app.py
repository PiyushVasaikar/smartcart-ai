import json
import os
from pathlib import Path
import re
import shutil
import socket
import subprocess
import time
import streamlit as st
import streamlit.components.v1 as components

ROOT_DIR = Path(__file__).parent
DIST_DIR = ROOT_DIR / "web" / "dist"
BACKEND_ENTRY = ROOT_DIR / "backend" / "src" / "server.js"

st.set_page_config(
    page_title="SmartCart AI — Shopping Intelligence Dashboard",
    page_icon="🛒",
    layout="wide",
    initial_sidebar_state="collapsed",
)

# Full-bleed layout so the React dashboard fills the viewport cleanly
st.markdown(
    """
    <style>
      html, body, [data-testid="stAppViewContainer"], [data-testid="stApp"], .main {
        margin: 0 !important;
        padding: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        overflow: hidden !important;
        background: #f5f3ff !important;
      }
      header[data-testid="stHeader"],
      [data-testid="stToolbar"],
      [data-testid="stDecoration"],
      [data-testid="stStatusWidget"],
      #MainMenu,
      footer {
        display: none !important;
      }
      .block-container,
      [data-testid="stMainBlockContainer"] {
        padding: 0 !important;
        margin: 0 !important;
        max-width: 100vw !important;
        width: 100vw !important;
        height: 100vh !important;
      }
      [data-testid="stElementContainer"],
      [data-testid="stCustomComponentV1"],
      iframe {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        height: 100vh !important;
        border: none !important;
        margin: 0 !important;
        padding: 0 !important;
        display: block !important;
      }
    </style>
    """,
    unsafe_allow_html=True,
)


def _is_port_open(host: str, port: int, timeout: float = 0.35) -> bool:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


@st.cache_resource(show_spinner=False)
def ensure_local_backend() -> bool:
    """Start the local Node.js Express backend on :3001 if present and not running."""
    if _is_port_open("127.0.0.1", 3001):
        return True

    node_bin = shutil.which("node")
    if not node_bin or not BACKEND_ENTRY.exists():
        return False

    try:
        subprocess.Popen(
            [node_bin, str(BACKEND_ENTRY)],
            cwd=str(ROOT_DIR / "backend"),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            start_new_session=True,
        )
        for _ in range(20):
            if _is_port_open("127.0.0.1", 3001, timeout=0.25):
                return True
            time.sleep(0.2)
    except OSError:
        return False
    return _is_port_open("127.0.0.1", 3001)


def _get_api_base(local_backend_up: bool) -> str:
    env_url = os.environ.get("SMARTCART_API_URL", "").strip()
    if env_url:
        return env_url
    try:
        secret_url = st.secrets.get("SMARTCART_API_URL", "")
        if secret_url:
            return str(secret_url).strip()
    except Exception:
        pass
    return "http://localhost:3001/api" if local_backend_up else ""


def _get_public_origin() -> str:
    """Resolve the current Streamlit host origin so srcdoc iframe assets load cleanly."""
    try:
        headers = st.context.headers
        host = headers.get("Host") or headers.get("host") or ""
        proto = headers.get("X-Forwarded-Proto") or headers.get("x-forwarded-proto") or "http"
        if host:
            return f"{proto}://{host}".rstrip("/")
    except Exception:
        pass
    return ""


def _rewrite_static_asset_paths(text: str, asset_prefix: str) -> str:
    """Point /logos/ and /products/ to Streamlit's static mount (absolute URL when available)."""
    for folder in ("logos", "products"):
        for quote in ('"', "'", "`"):
            text = text.replace(f"{quote}/{folder}/", f"{quote}{asset_prefix}/{folder}/")
    return text


@st.cache_data(show_spinner=False)
def load_inlined_app(cache_key: float, api_base: str, asset_prefix: str) -> str:
    index_path = DIST_DIR / "index.html"
    if not index_path.exists():
        return (
            "<div style='color:#0f172a;font-family:sans-serif;padding:2rem;'>"
            "Build missing: run <code>npm run build</code> inside <code>web/</code> first."
            "</div>"
        )

    html = index_path.read_text(encoding="utf-8")

    def replace_css(match: re.Match) -> str:
        href = match.group(1).lstrip("/")
        css_file = DIST_DIR / href
        if css_file.exists():
            return f"<style>{css_file.read_text(encoding='utf-8')}</style>"
        return match.group(0)

    html = re.sub(
        r'<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>',
        replace_css,
        html,
    )

    bootstrap = (
        "<script>"
        "window.__SMARTCART_STREAMLIT__=true;"
        f"window.__SMARTCART_API_BASE__={json.dumps(api_base)};"
        "</script>"
    )

    def replace_js(match: re.Match) -> str:
        src = match.group(1).lstrip("/")
        js_file = DIST_DIR / src
        if js_file.exists():
            js_code = js_file.read_text(encoding="utf-8").replace("</script>", "<\\/script>")
            js_code = _rewrite_static_asset_paths(js_code, asset_prefix)
            return f'{bootstrap}<script type="module">{js_code}</script>'
        return match.group(0)

    html = re.sub(
        r'<script[^>]+type="module"[^>]+src="([^"]+)"[^>]*></script>',
        replace_js,
        html,
    )
    return html


_local_up = ensure_local_backend()
_api_base = _get_api_base(_local_up)
_public_origin = _get_public_origin()
_asset_prefix = f"{_public_origin}/app/static" if _public_origin else "/app/static"
_dist_index = DIST_DIR / "index.html"
_cache_key = _dist_index.stat().st_mtime if _dist_index.exists() else 0.0
components.html(load_inlined_app(_cache_key, _api_base, _asset_prefix), height=900, scrolling=True)
