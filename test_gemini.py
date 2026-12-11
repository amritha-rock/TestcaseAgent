from app.services.gemini_service import ask_gemini

response = ask_gemini("Say hello and introduce yourself in one sentence.")

print("Gemini Response:")
print(response)