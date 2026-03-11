require('dotenv').config();
const express = require('express');
const ejs = require('ejs');
const dbCon=require('./app/config/dbCon')
const cors=require('cors')
const path=require('path')
const session = require('express-session');
const cookieParser = require('cookie-parser');

const app = express();
dbCon()

app.use(cors())

app.use(session({
    secret: 'hellowelcometowebskitters',
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000*60*60*24
    }
}))

app.use(cookieParser())

app.set("view engine", "ejs");
app.set('views','views')

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ limit: '10mb', extended:true }))

app.use(express.static('public'));
app.use('/uploads',express.static(path.join(__dirname,'/uploads')));
app.use('/uploads',express.static('uploads'));

const ApiRouter = require('./app/router/apiRouter')
app.use('/api', ApiRouter)

const AdminRouter = require('./app/router/adminRouter')
app.use('/admin', AdminRouter)

const PORT=process.env.PORT || 3006
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    
})