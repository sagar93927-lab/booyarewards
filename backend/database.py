import motor.motor_asyncio
import certifi

MONGO_DETAILS = "mongodb+srv://sagar93927_db_user:k1Y4iEbn9xQnpCBX@cluster0.ghrlbw2.mongodb.net/?retryWrites=true&w=majority"

client = motor.motor_asyncio.AsyncIOMotorClient(
    MONGO_DETAILS,
    tlsCAFile=certifi.where()
)
database = client.booyarewards_db

users_collection = database.get_collection("users")
tournaments_collection = database.get_collection("tournaments")
posts_collection = database.get_collection("community_posts")
queries_collection = database.get_collection("player_queries")
