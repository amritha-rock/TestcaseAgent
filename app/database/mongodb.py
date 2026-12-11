from pymongo import MongoClient
from pymongo.errors import ConnectionFailure

MONGO_URL = "mongodb://localhost:27017/"

client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)

try:
    client.admin.command("ping")
    print("MongoDB connected successfully!")

except ConnectionFailure as error:
    print(f"MongoDB connection failed: {error}")

db = client["testcase_agent"]

test_cases_collection = db["test_cases"]