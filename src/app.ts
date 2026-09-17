import express from 'express';
import path from 'path';
import router from './router';
import routerAdmin from './router-admin';
import morgan from 'morgan';
import { MORGAN_FORMAT } from './libs/config';
import cookieParser from 'cookie-parser';

import session from 'express-session';
import ConnectMongoDB from 'connect-mongodb-session';
import { mongoUrl, sessionSecret } from './libs/env';

const MongoDBStore = ConnectMongoDB(session);
const store = new MongoDBStore({
    uri: mongoUrl,
    collection: 'sessions',
});

/** ENTRANCE **/
const app = express();
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(morgan(MORGAN_FORMAT));
app.use(cookieParser());

/** SESSIONS **/
app.use(
    session({
        secret: sessionSecret,
        cookie: {maxAge:1000*3600*6}, //3hrs 
        store:store,
        resave:false,
        saveUninitialized:true
    })
);

/** VIEWS **/
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

/** ROUTERS **/

app.use("/admin", routerAdmin) // BSSR (EJS)
app.use("/", router); //SPA REACT

export default app;