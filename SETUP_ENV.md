# 🔧 Fix Your .env File - Quick Guide

## The Problem
Your `.env` file has the wrong format. It needs a connection string, not a mongosh command.

## ✅ Solution

### Step 1: Get Your MongoDB Atlas Credentials

You need:
1. **Username** - The database user you created in MongoDB Atlas
2. **Password** - The password for that user
3. **Cluster address** - `cluster0.ifidfiw.mongodb.net` (I can see you already have this!)

### Step 2: Update Your .env File

1. **Open** `backend/.env` in a text editor (Notepad, VS Code, etc.)

2. **Replace** the content with this (fill in YOUR username and password):

```env
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.ifidfiw.mongodb.net/hireking_dashboard?retryWrites=true&w=majority
PORT=4000
```

3. **Example** (if your username is `hireking_user` and password is `MyPass123`):

```env
MONGODB_URI=mongodb+srv://hireking_user:MyPass123@cluster0.ifidfiw.mongodb.net/hireking_dashboard?retryWrites=true&w=majority
PORT=4000
```

### Step 3: Important Notes

- ✅ Replace `YOUR_USERNAME` with your actual MongoDB Atlas username
- ✅ Replace `YOUR_PASSWORD` with your actual MongoDB Atlas password
- ✅ Keep `/hireking_dashboard` before the `?` (this is the database name)
- ✅ No spaces around the `=` sign
- ✅ No quotes needed
- ✅ Save the file

### Step 4: Test It

After updating `.env`, run:

```powershell
npm run import:json
```

You should see:
```
✓ Connected to MongoDB
✓ Successfully inserted XXXX documents
```

---

## 🔍 Where to Find Your Credentials

### If You Don't Remember Your Username/Password:

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com
2. **Login** to your account
3. **Go to "Database Access"** (left sidebar)
4. **Find your user** in the list
5. **Click the edit/pencil icon** to see or reset the password

### If You Haven't Created a User Yet:

1. **Go to "Database Access"** in MongoDB Atlas
2. **Click "Add New Database User"**
3. **Choose "Password"** authentication
4. **Enter username** (e.g., `hireking_user`)
5. **Enter password** (save it!)
6. **Select "Atlas admin"** privileges
7. **Click "Add User"**

---

## ❓ Still Having Issues?

**Error: "Authentication failed"**
- Double-check username and password
- Make sure there are no extra spaces
- Try resetting the password in Atlas

**Error: "Connection timeout"**
- Go to "Network Access" in Atlas
- Make sure your IP is whitelisted (or "Allow Access from Anywhere")

**Error: "Invalid connection string"**
- Make sure you replaced `YOUR_USERNAME` and `YOUR_PASSWORD`
- Check that `/hireking_dashboard` is before the `?`
- No quotes around the connection string


