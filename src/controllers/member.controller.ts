import { NextFunction, Request, Response } from "express";
import { T } from "../libs/types/common";
import { ExtendedRequest, LoginInput, Member, MemberInput, MemberUpdateInput } from "../libs/types/member";
import MemberService from "../service.models/Member.service";
import Errors, { HttpCode, Message } from "../libs/error";
import AuthService from "../service.models/Auth.service";
import { AUTH_DURATION } from "../libs/config";

const memberService = new MemberService()

const memberController: T = {};
const authService = new AuthService();
// For React

memberController.getCoffeeShop = async (req:Request, res:Response) => {
  try {
    console.log("getCoffeeShop");
    const result = await memberService.getCoffeeShop();
     res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getCoffeeShop:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
}

memberController.signup = async (req: Request, res: Response) => {
   try {
      console.log("signup", req.body);
      const input: MemberInput = req.body,
         result: Member = await memberService.signup(input),
         //TODO TOKENS
         token = await authService.createToken(result);

      res.cookie("access_token", token, {
         maxAge: AUTH_DURATION * 3600 * 1000,
         httpOnly: false,
      });

      res.status(HttpCode.CREATED).json({ member: result, access_token: token });
   } catch (err) {
      console.log("Error on signup", err);
      if (err instanceof Errors) res.status(err.code).json(err);
      else res.status(Errors.standard.code).json(Errors.standard);
   }
}

memberController.login = async (req: Request, res: Response) => {
   try {
      console.log("login");
      const input: LoginInput = req.body,
         result: Member = await memberService.login(input),
         //TODO TOKENS
         token = await authService.createToken(result);

      res.cookie("access_token", token, {
         maxAge: AUTH_DURATION * 3600 * 1000,
         httpOnly: false,
      });

      res.status(HttpCode.OK).json({ member: result, access_token: token });

   } catch (err) {
      console.log("Error on login", err);
      if (err instanceof Errors) res.status(err.code).json(err);
      else res.status(Errors.standard.code).json(Errors.standard);
   }
}

memberController.logout = (req: ExtendedRequest, res: Response) => {
  try {
    console.log("logout");
    res.cookie("accessToken", null, { maxAge: 0, httpOnly: true });
    res.status(HttpCode.OK).json({ logout: true });
  } catch (err) {
    console.log("Error, logout:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.getMemberDetail =  async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("getMemberDetail");
    const result = await memberService.getMemberDetail(req.member);
    res.status(HttpCode.OK).json(result);

    
  } catch (err) {
    console.log("Error, getMemberDetail:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.updateMember = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("updateMember");
    const input: MemberUpdateInput = req.body;
    if(req.file) input.memberImage = req.file.path.replace(/\\/g, "/");

    const result = await memberService.updateMember(req.member, input);
    res.status(HttpCode.OK).json(result);
   
  } catch (err) {
    console.log("Error, updateMember:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  } 
}

memberController.getTopUsers = async (req:Request, res:Response) =>{
  try {
    console.log("getTopUsers");
    const result = await memberService.getTopUsers();
     res.status(HttpCode.OK).json(result);
   } catch (err) {
    console.log("Error, getTopUsers:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  } 
}

memberController.getActiveBrewers = async (req: Request, res: Response) => {
  try {
    console.log("getActiveBrewers");
    const result = await memberService.getActiveBrewers();
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getActiveBrewers:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.verifyAuth = async(req: ExtendedRequest, res: Response, next:NextFunction) => {
  try {
    const token = req.cookies["accessToken"];
    if(token) req.member = await authService.checkAuth(token);

    if(!req.member)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);

   next();
  } catch (err) {
    console.log("Error, verifyAuth:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.retrieveAuth = async (
   req: ExtendedRequest,
   res: Response,
   next: NextFunction
) => {
   try {
      const token = req.cookies["accessToken"];
      if (token) req.member = await authService.checkAuth(token);
      next();
   }
   catch (err) {
      console.log("Error, retrieveAuth:", err);
      next();
   }
};

export default memberController;

