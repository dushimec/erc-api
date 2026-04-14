import axios from "axios";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "38ddf736945876da06130a402045e2de52b24e513aef92f3307984d6936029a5";
const adminId = "cmktj0e7j0000v1vcff8x0od2";
const targetUserId = "cmkwhvsey0015i61vn1ymu4cc";

const token = jwt.sign({ id: adminId }, JWT_SECRET, { expiresIn: "1h" });

async function test() {
    try {
        console.log("Calling local endpoint...");
        const response = await axios.post(
            `http://localhost:3004/api/v1/users/${targetUserId}/resend-code`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        console.log("Response:", response.data);
    } catch (error: any) {
        if (error.response) {
            console.log("Error Response:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.log("Error:", error.message);
        }
    }
}

test();
