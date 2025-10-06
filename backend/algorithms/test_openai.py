#!/usr/bin/env python3
"""
Test OpenAI API connectivity
"""

import os
import time
from dotenv import load_dotenv
import openai

load_dotenv()

def test_openai_api():
    """Test OpenAI API connectivity"""
    
    print("Testing OpenAI API Connectivity...")
    print("=" * 40)
    
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        print("[ERROR] OPENAI_API_KEY not found in environment")
        return False
    
    print(f"API Key: {api_key[:20]}...{api_key[-10:]}")
    
    try:
        # Create client with strict timeout
        client = openai.OpenAI(
            api_key=api_key,
            timeout=8.0,
            max_retries=0
        )
        
        print("\\nTesting simple API call...")
        start_time = time.time()
        
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": "Say 'Hello World' in JSON format: {\"message\": \"Hello World\"}"}],
            temperature=0,
            max_tokens=50
        )
        
        end_time = time.time()
        
        print(f"[OK] API call completed in {end_time - start_time:.2f} seconds")
        print(f"[OK] Response: {response.choices[0].message.content}")
        
        return True
        
    except Exception as e:
        print(f"[ERROR] API call failed: {e}")
        return False

if __name__ == "__main__":
    success = test_openai_api()
    if success:
        print("\\n[SUCCESS] OpenAI API is working correctly!")
    else:
        print("\\n[FAILED] OpenAI API has issues")