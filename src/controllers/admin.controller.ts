import { Request, Response } from "express";
import { T } from "../libs/types/common";
import MemberService from "../service.models/Member.service";
import { AdminRequest, LoginInput, MemberInput } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";

const memberService = new MemberService();

const adminController: T = {};
adminController.goHome = (req: Request, res: Response) => {
   try {
      res.render("home");
   } catch (err) {
      console.log("Error on goHome", err);
   }
};

adminController.getSignup = (req: Request, res: Response) => {
   try {
      res.render("signup");
   } catch (err) {
      console.log("Error on getSignup", err);
   }
};

adminController.getLogin = (req: Request, res: Response) => {
   try {
      res.render("login");
   } catch (err) {
      console.log("Error on getLogin", err);
   }
};
/** BSSR **/
adminController.processSignup = async (req: AdminRequest, res: Response) => {
   try {
      console.log("processSignup");
      const newmember: MemberInput = req.body;
      newmember.memberType = MemberType.ADMIN;
      const result = await memberService.processSignup(newmember);
      //SESSIONS AUTHENTICATION
      req.session.member = result;
      req.session.save(function () {
         res.send(result);
      });

   } catch (err) {
      console.log("Error on processSignup", err);
      res.send(err);
   }
}

adminController.processLogin = async (req: AdminRequest, res: Response) => {
   try {
      console.log("processLogin");
      console.log("body", req.body);
      const input: LoginInput = req.body;

      const result = await memberService.processLogin(input);
      // SESSIONS AUTHENTICATION
      req.session.member = result;
      req.session.save(function () {
         res.send(result);
      });

   } catch (err) {
      console.log("Error on processLogin", err);
      res.send(err);
   }
}



export default adminController;