import  {Request,Response} from "express";
import { T } from "../libs/types/common";
import { LoginInput, Member, MemberInput } from "../libs/types/member";
import MemberService from "../service.models/Member.service";
import Errors, { HttpCode, Message } from "../libs/error";
import AuthService from "../service.models/Auth.service";
import { AUTH_DURATION } from "../libs/config";

const  memberService = new MemberService()

const memberController: T = {};
const authService = new AuthService();
// For React

memberController.signup =  async (req:Request, res:Response) => {
   try{
    console.log("signup", req.body);
    const input:MemberInput = req.body,
     result:Member = await memberService.signup(input),
     //TODO TOKENS
     token = await authService.createToken(result);
     
     res.cookie("access_token", token, {
         maxAge: AUTH_DURATION * 3600 * 1000, 
         httpOnly: false,
       });
   
    res.status (HttpCode.CREATED).json({member:result, access_token:token});
   }catch(err){
    console.log("Error on signup", err);
    if(err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
   }
}

memberController.login = async (req:Request, res:Response) => {
   try{
    console.log("login");
    const input: LoginInput = req.body,
      result:Member = await memberService.login(input),
      //TODO TOKENS
       token = await authService.createToken(result);
     
       res.cookie("access_token", token, {
         maxAge: AUTH_DURATION * 3600 * 1000, 
         httpOnly: false,
       });
      
    res.status (HttpCode.OK).json({member:result, access_token:token});

   }catch(err){
    console.log("Error on login", err);
    if(err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
   }
}

memberController.verifyAuth = async (req:Request, res:Response) => {
   try{
      let member = null;
      const token = req.cookies["access_token"];
      if(token) member =  await authService.checkAuth(token);

      if(!member) 
         throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);
      res.status (HttpCode.OK).json({member:member});
   }
   catch(err){
       console.log("Error on verifyAuth", err);
    if(err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
   }
}

export default memberController;

