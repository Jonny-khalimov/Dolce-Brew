import {Request,Response} from "express";
import { T } from "../libs/types/common";
import MemberService from "../service.models/Member.service";
import { LoginInput, MemberInput } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";

const memberService = new MemberService();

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

adminController.processLogin = async (req:Request, res:Response) => {
   try{
    console.log("processLogin");
    console.log("body", req.body);
    const input: LoginInput = req.body;

    const result = await memberService.processLogin(input);
    //TODO SESSIONS AUTHENTICATION
   
    res.send(result);

   }catch(err){
    console.log("Error on processLogin", err);
    res.send(err);
   }
}

adminController.processSignup =  async (req:Request, res:Response) => {
   try{
    console.log("processSignup");
    console.log("body", req.body);
    const newmember:MemberInput = req.body;
    newmember.memberType = MemberType.ADMIN;

    const result = await memberService.processSignup(newmember);
    //TODO SESSIONS AUTHENTICATION
     res.send(result);
   }catch(err){
    console.log("Error on processSignup", err);
    res.send(err);
   }
}

export default adminController;