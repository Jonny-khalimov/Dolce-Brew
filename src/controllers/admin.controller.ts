import { NextFunction, Request, Response } from "express";
import path from "path";
import { T } from "../libs/types/common";
import MemberService from "../service.models/Member.service";
import { AdminRequest, LoginInput, MemberInput } from "../libs/types/member";
import { MemberType } from "../libs/enums/member.enum";
import Errors, { HttpCode, Message } from "../libs/error";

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
      res.redirect("/admin");
   }
};

adminController.getLogin = (req: Request, res: Response) => {
   try {
      res.render("login");
   } catch (err) {
      console.log("Error on getLogin", err);
      res.redirect("/admin");
   }
};
/** BSSR **/
adminController.processSignup = async (req: AdminRequest, res: Response) => {
   try {
      console.log("processSignup");
      const file = req.file;
      if(!file) throw new Errors (HttpCode.BAD_REQUEST,Message.SOMETHING_WENT_WRONG);
      
      const newMember: MemberInput = req.body;
      const uploadsRoot = path.join(process.cwd(), "uploads");
      const rel = path.relative(uploadsRoot, file.path).replace(/\\/g, "/");
      newMember.memberImage = "/uploads/" + rel;
      newMember.memberType = MemberType.ADMIN;
      const result = await memberService.processSignup(newMember);
      //SESSIONS AUTHENTICATION
      req.session.member = result;
      req.session.save(function () {
         res.redirect("/admin/product/all");
      });
   } catch (err) {
      console.log("Error on processSignup", err);
      const message = err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG
      res.send(`<script> alert("${message}"); window.location.replace('/admin/signup'); </script>`);
   }
};

adminController.processLogin = async (req: AdminRequest, res: Response) => {
   try {
      console.log("processLogin");
      const input: LoginInput = req.body;

      const result = await memberService.processLogin(input);
      // SESSIONS AUTHENTICATION
      req.session.member = result;
      req.session.save(function () {
         res.redirect("/admin/product/all");
      });
   } catch (err) {
      console.log("Error on processLogin", err);
      const message = err instanceof Errors ? err.message : Message.SOMETHING_WENT_WRONG
      res.send(`<script> alert("${message}"); window.location.replace('/admin/login'); </script>`);
   }
};

adminController.processLogout = async (req: AdminRequest, res: Response) => {
   try {
      console.log("processLogout");
      req.session.destroy(function () {
      const message = ("CONFIRM:Are you sure you want to log out of your account?")
      res.send(`<script> alert("${message}"); window.location.replace('/admin'); </script>`);
      });
   } catch (err) {
      console.log("Error on processLogout", err);
      res.redirect("/admin");
   }
};
/** Users get & update */
adminController.getUsers = async (req: AdminRequest, res: Response) => {
   try {
      console.log("getUsers");
      const result = await memberService.getUsers();

      res.render("users", {
  users: result,
  member: req.session?.member || null,
});
   } catch (err) {
      console.log("Error on getUsers", err);
      res.redirect("/admin/login");
   }
};

adminController.updateChosenUser = async (req: Request, res: Response) => {
   try {
      console.log("updateChosenUser");
      const result = await memberService.updateChosenUser(req.body);
      res.status(HttpCode.OK).json({data:result});
   } catch (err) {
      console.log("Error on updateChosenUser", err);
      if(err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
   }
};



// FOR TEST 
adminController.checkAuthSession = async (req: AdminRequest, res: Response) => {
   try {
      console.log("checkAuthSession");
      if (req.session?.member) res.send(`Hi, ${req.session.member.memberNick}`);
      else res.send(Message.NOT_AUTHENTICATED)
   } catch (err) {
      console.log("Error on processLogin", err);
      res.send(err);
   }
};

adminController.verifyAdmin = (
   req: AdminRequest,
   res: Response,
   next: NextFunction
) => {

   if (req.session?.member?.memberType === MemberType.ADMIN) {
      req.member = req.session.member;
      next();
   } else {
      const message = Message.NOT_AUTHENTICATED
      res.send(
         `<script> alert("${message}"); window.location.replace('/admin/login'); </script>`
      );
   }
};



export default adminController;