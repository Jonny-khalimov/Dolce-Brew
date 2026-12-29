# Dolce Brew API and Admin

The backend of a coffee shop. One Express server gives customers a REST API and gives the shop owner an admin site.

**[Live demo](https://dolce-brew-production-jonny.up.railway.app)** · **[Case study](https://jonny-amirshok-khalimov-website.vercel.app/#dolce-brew)** · **[Customer app repository](https://github.com/Jonny-khalimov/Dolce-Brew-react)**

## What it does

- **Customers**: sign up, search the menu, order, and follow an order through three stages.
- **Shop owner**: add products with sizes, prices and up to five photos, put them on or off the menu, and manage members at `/admin`.

## What is interesting in the code

- **Two kinds of sign-in**: a JWT cookie for customers, and a session for the admin.
- **Order items in their own collection**: each item keeps the price at the time of the order, so later price changes don't touch old orders.
- **Clear layers**: [`controllers`](src/controllers), [`service.models`](src/service.models) and [`schema.models`](src/schema.models).
- **Photos survive a deployment**: they live on a mounted volume, and the server adds any missing starter photos when it starts.

## Stack

Express, TypeScript, MongoDB (Mongoose), EJS, Multer

## Run locally

You need Node 22 and MongoDB.

```bash
npm install
cp .env.example .env
npm run start:dev         # http://localhost:3003
```

For local use, set these in `.env`:

```
MONGO_URL=mongodb://127.0.0.1:27017/dolce-brew
SECRET_TOKEN=any-long-random-text
SESSION_SECRET=another-long-random-text
CLIENT_URL=http://localhost:3000
ADMIN_URL=http://localhost:3003
NODE_ENV=development
UPLOAD_ROOT=./uploads
```
