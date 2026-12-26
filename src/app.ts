import express from 'express';
import path from 'path';
import cors from 'cors';
import router from './router';
import routerAdmin from './router-admin';
import morgan from 'morgan';
import { MORGAN_FORMAT } from './libs/config';
import cookieParser from 'cookie-parser';

import session from 'express-session';
import ConnectMongoDB from 'connect-mongodb-session';
import { allowedOrigins, isProduction, mongoUrl, sessionSecret } from './libs/env';
import { uploadRoot } from './libs/upload-paths';

const MongoDBStore = ConnectMongoDB(session);
const store = new MongoDBStore({
    uri: mongoUrl,
    collection: 'sessions',
});

/** ENTRANCE **/
const app = express();
app.set('trust proxy', 1);

app.use(cors({
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        console.warn(`CORS blocked origin: ${origin}`);
        callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use("/uploads", express.static(uploadRoot));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(morgan(MORGAN_FORMAT));
app.use(cookieParser());

/** SESSIONS **/
app.use(
    session({
        secret: sessionSecret,
        cookie: {
            maxAge: 1000 * 3600 * 6,
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
        },
        store,
        resave: false,
        saveUninitialized: true,
        proxy: isProduction,
    })
);

/** VIEWS **/
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

/** ROUTERS **/

app.use("/admin", routerAdmin) // BSSR (EJS)
app.use("/", router); //SPA REACT

export default app;