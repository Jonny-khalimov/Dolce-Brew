import {Request,Response} from "express";
import { T } from "../libs/types/common";


const adminController: T = {};
adminController.goHome = (req:Request, res:Response) => {
   try{
     res.send(" Home page");
   }catch(err){
    console.log("Error on goHome", err);
   }
};

adminController.getLogin = (req:Request, res:Response) => {
   try{
     res.send(" Login page");
   }catch(err){
    console.log("Error on getLogin", err);
   }
};

adminController.getSignup = (req:Request, res:Response) => {
   try{
     res.send(" Signup page");
   }catch(err){
    console.log("Error on getSignup", err);
   }
};

adminController.processLogin = (req:Request, res:Response) => {
   try{
     res.send(" Post Done");
   }catch(err){
    console.log("Error on processLogin", err);
   }
}

adminController.processSignup = (req:Request, res:Response) => {
   try{
    console.log("processSignup")
     res.send(" Done ");
   }catch(err){
    console.log("Error on processSignup", err);
   }
}

export default adminController;