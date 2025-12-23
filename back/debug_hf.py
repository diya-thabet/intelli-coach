import httpx
import asyncio

API_KEY = ""
# Using the new high-availability small model
MODEL_ID = "meta-llama/Llama-3.2-3B-Instruct" 
API_URL = "https://router.huggingface.co/v1/chat/completions"

async def test_connection():
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "model": MODEL_ID,
        "messages": [
            {"role": "user", "content": "Hello! Are you working?"}
        ],
        "max_tokens": 50,
        "stream": False
    }
    
    print(f"Testing {MODEL_ID} on Router...")
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(API_URL, headers=headers, json=payload, timeout=20.0)
            print(f"Status: {response.status_code}")
            if response.status_code == 200:
                print("SUCCESS!")
                print(response.json()['choices'][0]['message']['content'])
            else:
                print(f"FAILED: {response.text}")
        except Exception as e:
            print(f"Exception: {e}")

if __name__ == "__main__":
    asyncio.run(test_connection())
