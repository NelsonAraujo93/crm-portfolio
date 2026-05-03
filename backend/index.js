
require('dotenv').config();
var app = require('./app');
var http = require('http');
const httpServer = http.createServer(app);
var mongoose = require('mongoose');
var port = process.env.PORT || 3902;
const io = require("socket.io")(httpServer,{
  cors:{
      origin:"*"
  }
});


/*let dataUncheckedNews = [];
let dataCheckedNews = [];
let loggedUsers= [];*/
//let users = [];


/*const addUncheckedNews = (news) =>{
  dataUncheckedNews = news;
}*/
io.on("connection", (socket)=>{
  socket.on("new-service", (data) =>{
    var dataNotify=data;
    dataNotify.kind='New service';
    io.emit("update-services");
    io.emit("update-notify",dataNotify)
  });
  socket.on("cancel-service", (data) =>{
    var dataNotify=data;
    dataNotify.kind='Canceled service';
    io.emit("update-services");
    io.emit("update-notify",dataNotify)
  });
  socket.on("new-user", (data) =>{
    var dataNotify=data;
    dataNotify.kind='New user';
    io.emit("update-users");
    io.emit("update-notify",dataNotify)
  });
  socket.on("new-request", (data) =>{
    var dataNotify=data;
    dataNotify.kind='New request';
    io.emit("update-requests");
    io.emit("update-notify",dataNotify)
  });
  socket.on("update-request-manager", (data) =>{
    io.emit("update-requests-"+data.userId);
  });
  socket.on("update-service-manager", (data) =>{
    console.log(data);
    io.emit("update-services-"+data.userId);
  });
  socket.on("new-message", (data) =>{
    var dataNotify=data;
    dataNotify.kind='New message';
    io.emit("update-messages-"+data.id,data.chat)
    io.emit("update-notify",dataNotify);
  });
  socket.on("update-users-done",()=>{
    io.emit("update-users");
  });
  socket.on("new-message-manager", (data) =>{
    var dataNotify=data;
    dataNotify.kind='New message from manager';
    io.emit("update-messages-"+data.id,data.chat)
    io.emit("update-notify-manager",dataNotify);
  });
});


mongoose.Promise = global.Promise;

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true })
    .then(() => {
        console.log('buenos días');
        httpServer.listen(port, () => {
            console.log("server starting on porto : " + port);
        });
    });