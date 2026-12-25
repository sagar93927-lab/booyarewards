import os
from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = os.getenv(
    "MONGO_URL",
    "mongodb+srv://sagar93927_db_user:Sagar%4093927@cluster0.ghrlbw2.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
)

client = AsyncIOMotorClient(
    MONGO_URL,
    tls=True,
    tlsAllowInvalidCertificates=True,
    serverSelectionTimeoutMS=15000
)
db = client["booyarewards_db"]

users_collection = db["users"]
tournaments_collection = db["tournaments"]
events_collection = db["events"]
team_roles_collection = db["team_roles"]
