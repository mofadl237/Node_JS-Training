import { EventEmitter } from "node:events";

const myEmmiter = new EventEmitter();
myEmmiter.on("event", (data) => {
  console.log("an event occurred!",data);
}   )

myEmmiter.emit("event","Mohamed");
