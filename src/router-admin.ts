import express from "express";
const routerAdmin = express.Router();
import adminController from "./controllers/admin.controller";
import productController from "./controllers/product.controller";
import makeUploader from "./libs/utils/uploader";

/** Admin**/
routerAdmin.get("/", adminController.goHome);

routerAdmin
.get("/login", adminController.getLogin)
.post("/login", adminController.processLogin);

routerAdmin
.get("/signup", adminController.getSignup)
.post("/signup", 
    makeUploader("members").single("memberImage"),
    adminController.processSignup);

routerAdmin
.get("/logout", adminController.processLogout);

// for test
routerAdmin.get("/check-me", adminController.checkAuthSession);

/** Product**/
routerAdmin
.get("/product/all",
    adminController.verifyAdmin,
    productController.getAllProducts)

.post("/create/product",
     adminController.verifyAdmin,
     makeUploader("products").array("productImages",5 ),
    productController.createNewProduct
)

.post("/product/:id",
     adminController.verifyAdmin,
    productController.updateChosenProduct
);
    
/** User**/
routerAdmin
.get("/user/all",adminController.verifyAdmin, adminController.getUsers)
.post("/edit/user",adminController.verifyAdmin,adminController.updateChosenUser)

export default routerAdmin;