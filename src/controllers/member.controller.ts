import  {Request,Response} from "express";
import { T } from "../libs/types/common";
import { LoginInput, Member, MemberInput } from "../libs/types/member";
import MemberService from "../service.models/Member.service";
import Errors from "../libs/error";
import AuthService from "../service.models/Auth.service";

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
     console.log("token=>", token);
   
     res.json({member:result});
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
     console.log("token=>", token);
   
      
    res.json({member:result});

   }catch(err){
    console.log("Error on login", err);
    if(err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
   }
}

export default memberController;

