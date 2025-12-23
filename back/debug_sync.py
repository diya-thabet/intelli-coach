import requests
import os

API_KEY = ""
MODEL_ID = "meta-llama/Meta-Llama-3-8B-Instruct"

def test_url(url, name):
    print(f"\n--- Testing {name} ---")
    print(f"URL: {url}")
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    payload = {
        "model": MODEL_ID,
        "messages": [{"role": "user", "content": "Test"}],
        "max_tokens": 10
    }
    
    try:
        response = requests.post(url, headers=headers, json=payload, timeout=10)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text[:200]}...") # Truncate
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Test 1: Router
    test_url("https://router.huggingface.co/v1/chat/completions", "Router")
    
    # Test 2: Inference API
    test_url(f"https://api-inference.huggingface.co/models/{MODEL_ID}/v1/chat/completions", "Inference API (OpenAI Compatible)")
    
    # Test 3: Raw Inference API (Non-Chat) - Fallback check
    print("\n--- Testing Raw Inference (Backup) ---")
    url = f"https://api-inference.huggingface.co/models/{MODEL_ID}"
    try:
        resp = requests.post(
            url, 
            headers={"Authorization": f"Bearer {API_KEY}"}, 
            json={"inputs": "Say hi."},
            timeout=10
        )
        print(f"Status: {resp.status_code}")
        print(f"Response: {resp.text[:200]}...")
    except Exception as e:
        print(f"Error: {e}")
