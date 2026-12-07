import express from "express"
import "dotenv/config"
import Authentication from "./routes/authRoute.js"
import Groups from "./routes/groupRoute.js"
import cookieParser from "cookie-parser";



const app = express();
const port = process.env.PORT || 8001 ;

app.use(express.json());
app.use(express.urlencoded({extended : true}))
app.use(cookieParser());

app.use("/auth" ,  Authentication)
app.use("/api" ,  Groups)

app.listen(port , () => {

  console.log(`Server is listening at port ${port}`);

})
