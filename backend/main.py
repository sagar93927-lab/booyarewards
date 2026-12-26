from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import re
from database import (
    users_collection,
    tournaments_collection,
    events_collection,
    team_roles_collection,
)

app = FastAPI(title="BOOYAREWARDS API", version="2.9")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": f"Backend Error: {str(exc)}"},
        headers={"Access-Control-Allow-Origin": "*"},
    )

class UserRegister(BaseModel):
    fullName: str
    username: str
    email: str
    password: str
    phone: Optional[str] = ""
    ffUid: str
    ffName: str
    bgmiUid: Optional[str] = ""
    bgmiName: Optional[str] = ""
    upiId: Optional[str] = ""
    qrPreview: Optional[str] = ""

class UserLogin(BaseModel):
    identifier: str
    password: str

class ProfileUpdate(BaseModel):
    username: Optional[str] = ""
    email: str
    newEmail: Optional[str] = ""
    newPassword: Optional[str] = ""
    dpPreview: Optional[str] = ""
    bio: Optional[str] = ""
    instaLink: Optional[str] = ""
    phone: Optional[str] = ""
    cityState: Optional[str] = ""
    fullName: Optional[str] = ""
    ffUid: Optional[str] = ""
    ffName: Optional[str] = ""
    upiId: Optional[str] = ""

class TournamentCreate(BaseModel):
    id: int
    title: str
    game: str
    categoryKey: str
    categoryLabel: str
    specialType: Optional[str] = ""
    mode: str
    entryFee: str
    winningReward: str
    startsIn: str
    matchTimestamp: Optional[int] = 0
    roomPassword: str
    thumbnail: Optional[str] = ""
    maxSlots: Optional[int] = 48
    createdAt: Optional[str] = ""

class JoinTournamentReq(BaseModel):
    tournamentId: int
    username: str
    email: str

class PayoutUpdateReq(BaseModel):
    username: str
    addAmount: int
    addWin: bool = False
    note: Optional[str] = "Tournament Prize Payout"

class EventCreateReq(BaseModel):
    id: int
    title: str
    subtitle: Optional[str] = ""
    image: str
    tag: Optional[str] = "SPECIAL EVENT 🔥"

class TeamMemberAssignReq(BaseModel):
    username: str
    roleTitle: str = "BOOYA Moderator"
    canHostTournaments: bool = False
    canManagePayouts: bool = False
    canManageEvents: bool = False
    canManageCommunity: bool = False

@app.get("/")
def read_root():
    return {"message": "BOOYAREWARDS Cloud Backend v2.9 is Live!"}

@app.post("/api/v1/auth/register")
async def register_user(user: UserRegister):
    clean_email = user.email.strip().lower()
    clean_username = user.username.strip().lstrip("@")

    existing_email = await users_collection.find_one({"email": clean_email})
    if existing_email:
        raise HTTPException(status_code=400, detail="Ye Email pehle se registered hai!")

    existing_user = await users_collection.find_one({
        "username": {"$regex": f"^{re.escape(clean_username)}$", "$options": "i"}
    })
    if existing_user:
        raise HTTPException(status_code=400, detail="Ye Username pehle se kisi ne le liya hai!")

    user_dict = user.dict()
    user_dict["email"] = clean_email
    user_dict["username"] = clean_username
    user_dict["password"] = user.password.strip()
    user_dict["dpPreview"] = ""
    user_dict["bio"] = "Competitive Battle Royale Player on BOOYAREWARDS"
    user_dict["instaLink"] = ""
    user_dict["level"] = 1
    user_dict["xp"] = 100
    user_dict["matches"] = 0
    user_dict["wins"] = 0
    user_dict["walletBalance"] = "₹0"
    user_dict["matchHistory"] = []
    user_dict["payoutHistory"] = []

    await users_collection.insert_one(user_dict)
    user_dict.pop("_id", None)
    user_dict.pop("password", None)
    return {"success": True, "message": "Account Cloud MongoDB mein save ho gaya!", "user": user_dict}

@app.post("/api/v1/auth/login")
async def login_user(creds: UserLogin):
    ident = creds.identifier.strip().lstrip("@")
    pwd = creds.password.strip()

    user = await users_collection.find_one({
        "$or": [
            {"email": {"$regex": f"^{re.escape(ident)}$", "$options": "i"}},
            {"username": {"$regex": f"^{re.escape(ident)}$", "$options": "i"}},
            {"phone": ident}
        ]
    })

    if not user:
        raise HTTPException(status_code=401, detail="Is Email / Username se koi account nahi mila!")

    if str(user.get("password", "")).strip() != pwd:
        raise HTTPException(status_code=401, detail="Password galat hai! Sahi password daalein.")

    user.pop("_id", None)
    user.pop("password", None)
    return {"success": True, "message": "Login successful!", "user": user}

@app.post("/api/v1/user/update-profile")
async def update_profile(data: ProfileUpdate):
    existing = None
    if data.username:
        existing = await users_collection.find_one({"username": data.username.strip()})
    if not existing and data.email:
        existing = await users_collection.find_one({"email": data.email.strip().lower()})
    if not existing:
        raise HTTPException(status_code=404, detail="User nahi mila!")

    skip_keys = {"email", "username", "newEmail", "newPassword"}
    update_fields = {
        k: v for k, v in data.dict().items()
        if k not in skip_keys and v is not None and v != ""
    }

    if data.newEmail and data.newEmail.strip():
        clean_new_email = data.newEmail.strip().lower()
        if clean_new_email != existing.get("email"):
            email_taken = await users_collection.find_one({"email": clean_new_email})
            if email_taken:
                raise HTTPException(status_code=400, detail="Ye naya Email kisi aur account se juda hai!")
            update_fields["email"] = clean_new_email

    if data.newPassword and data.newPassword.strip():
        if len(data.newPassword.strip()) < 6:
            raise HTTPException(status_code=400, detail="Password kam se kam 6 characters ka hona chahiye!")
        update_fields["password"] = data.newPassword.strip()

    if update_fields:
        await users_collection.update_one({"_id": existing["_id"]}, {"$set": update_fields})

    updated_user = await users_collection.find_one({"_id": existing["_id"]})
    updated_user.pop("_id", None)
    updated_user.pop("password", None)
    return {"success": True, "user": updated_user}

@app.get("/api/v1/events")
async def get_events():
    cursor = events_collection.find({})
    items = []
    async for doc in cursor:
        doc.pop("_id", None)
        items.append(doc)
    items.sort(key=lambda x: int(x.get("id", 0)), reverse=True)
    return {"events": items}

@app.post("/api/v1/events")
async def create_event(ev: EventCreateReq):
    ev_dict = ev.dict()
    await events_collection.insert_one(ev_dict)
    ev_dict.pop("_id", None)
    return {"success": True, "event": ev_dict}

@app.delete("/api/v1/events/{ev_id}")
async def delete_event(ev_id: int):
    await events_collection.delete_one({"id": ev_id})
    return {"success": True}

@app.get("/api/v1/team")
async def get_team_members():
    cursor = team_roles_collection.find({})
    members = []
    async for doc in cursor:
        doc.pop("_id", None)
        members.append(doc)
    return {"team": members}

@app.post("/api/v1/team/assign")
async def assign_team_member(req: TeamMemberAssignReq):
    clean_u = req.username.strip().lstrip("@")
    user = await users_collection.find_one({
        "username": {"$regex": f"^{re.escape(clean_u)}$", "$options": "i"}
    })
    if not user:
        raise HTTPException(status_code=404, detail=f"@{clean_u} naam ka koi registered user nahi mila!")

    member_doc = {
        "username": user.get("username"),
        "fullName": user.get("fullName", user.get("username")),
        "dpPreview": user.get("dpPreview", ""),
        "roleTitle": req.roleTitle.strip() or "BOOYA Team",
        "canHostTournaments": req.canHostTournaments,
        "canManagePayouts": req.canManagePayouts,
        "canManageEvents": req.canManageEvents,
        "canManageCommunity": req.canManageCommunity,
    }

    await team_roles_collection.update_one(
        {"username": user.get("username")},
        {"$set": member_doc},
        upsert=True
    )
    return {"success": True, "member": member_doc}

@app.delete("/api/v1/team/{username}")
async def remove_team_member(username: str):
    clean_u = username.strip().lstrip("@")
    await team_roles_collection.delete_one({
        "username": {"$regex": f"^{re.escape(clean_u)}$", "$options": "i"}
    })
    return {"success": True}

@app.get("/api/v1/tournaments")
async def get_tournaments():
    cursor = tournaments_collection.find({})
    items = []
    async for doc in cursor:
        doc.pop("_id", None)
        items.append(doc)
    items.sort(key=lambda x: int(x.get("id", 0)), reverse=True)
    return {"tournaments": items}

@app.post("/api/v1/tournaments")
async def create_tournament(t: TournamentCreate):
    t_dict = t.dict()
    t_dict["status"] = "ACTIVE"
    t_dict["joinedPlayers"] = []
    await tournaments_collection.insert_one(t_dict)
    t_dict.pop("_id", None)
    return {"success": True, "tournament": t_dict}

@app.delete("/api/v1/tournaments/{t_id}")
async def delete_tournament(t_id: int):
    res = await tournaments_collection.delete_one({"id": t_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Tournament nahi mila!")
    return {"success": True, "message": "Tournament deleted!"}

@app.post("/api/v1/tournaments/join")
async def join_tournament(req: JoinTournamentReq):
    user = await users_collection.find_one({"email": req.email.lower()})
    if not user:
        raise HTTPException(status_code=404, detail="User profile nahi mila!")

    t = await tournaments_collection.find_one({"id": req.tournamentId})
    if not t:
        raise HTTPException(status_code=404, detail="Tournament nahi mila!")

    joined_list = t.get("joinedPlayers", [])
    if len(joined_list) >= int(t.get("maxSlots", 48)):
        raise HTTPException(status_code=400, detail="Room Full ho chuka hai!")

    player_card = {
        "username": user.get("username"),
        "fullName": user.get("fullName"),
        "ffName": user.get("ffName"),
        "ffUid": user.get("ffUid"),
        "dpPreview": user.get("dpPreview", ""),
        "bio": user.get("bio", ""),
        "instaLink": user.get("instaLink", ""),
        "level": user.get("level", 1),
        "wins": user.get("wins", 0),
        "matches": user.get("matches", 0),
        "upiId": user.get("upiId", ""),
        "qrPreview": user.get("qrPreview", ""),
        "phone": user.get("phone", ""),
    }

    if not any(p.get("username") == player_card["username"] for p in joined_list):
        joined_list.append(player_card)
        await tournaments_collection.update_one(
            {"id": req.tournamentId},
            {"$set": {"joinedPlayers": joined_list}}
        )
        history_entry = {
            "tournamentId": t.get("id"),
            "title": t.get("title"),
            "category": t.get("categoryLabel", "Free Fire Match"),
            "entryFee": t.get("entryFee", "₹0"),
            "date": t.get("startsIn", datetime.now().strftime("%Y-%m-%d")),
            "status": "JOINED"
        }
        await users_collection.update_one(
            {"email": req.email.lower()},
            {
                "$inc": {"matches": 1, "xp": 50},
                "$push": {"matchHistory": history_entry}
            }
        )

    return {"success": True, "joinedPlayers": joined_list}

@app.post("/api/v1/tournaments/{t_id}/end")
async def end_tournament(t_id: int):
    await tournaments_collection.update_one(
        {"id": t_id},
        {"$set": {"status": "ENDED"}}
    )
    return {"success": True}

@app.get("/api/v1/users/count")
async def get_total_users_count():
    total = await users_collection.count_documents({})
    return {"totalUsers": total}

@app.get("/api/v1/users/search")
async def search_players(q: str = ""):
    raw_q = q.strip().lstrip("@").strip()
    if not raw_q:
        return {"users": []}

    safe_q = re.escape(raw_q)
    cursor = users_collection.find({
        "$or": [
            {"username": {"$regex": safe_q, "$options": "i"}},
            {"fullName": {"$regex": safe_q, "$options": "i"}},
            {"ffUid": {"$regex": safe_q, "$options": "i"}},
            {"ffName": {"$regex": safe_q, "$options": "i"}},
            {"email": {"$regex": safe_q, "$options": "i"}},
        ]
    }).limit(15)

    results = []
    async for u in cursor:
        u.pop("_id", None)
        u.pop("password", None)
        results.append(u)
    return {"users": results}

@app.post("/api/v1/users/payout")
async def send_player_payout(req: PayoutUpdateReq):
    user = await users_collection.find_one({"username": req.username})
    if not user:
        raise HTTPException(status_code=404, detail="Player nahi mila!")

    curr_raw = str(user.get("walletBalance", "₹0")).replace("₹", "").strip()
    curr_num = int(curr_raw) if curr_raw.isdigit() else 0
    new_bal = f"₹{curr_num + req.addAmount}"

    inc_fields = {"xp": 150}
    if req.addWin:
        inc_fields["wins"] = 1

    payout_entry = {
        "amount": f"₹{req.addAmount}",
        "note": req.note,
        "date": datetime.now().strftime("%d %b %Y, %I:%M %p"),
        "status": "CREDITED ✓"
    }

    await users_collection.update_one(
        {"username": req.username},
        {
            "$set": {"walletBalance": new_bal},
            "$inc": inc_fields,
            "$push": {"payoutHistory": payout_entry}
        }
    )
    updated = await users_collection.find_one({"username": req.username})
    updated.pop("_id", None)
    updated.pop("password", None)
    return {"success": True, "user": updated}