import axios from "axios";

const targetUserId = "cmkwhvsey0015i61vn1ymu4cc";
const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNta3RqMGU3ajAwMDB2MXZjZmY4eDBvZDIiLCJpYXQiOjE3Njk1MTk1MTgsImV4cCI6MTc2OTUyMzExOH0.w2fET6NPJOil5UqDWYmBEaLe_8HdbJVxcmxFdfXwKOU";

async function test() {
    try {
        const response = await axios.post(
            `http://localhost:3004/api/v1/users/${targetUserId}/resend-code`,
            {},
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        console.log("SUCCESS RESPONSE:", JSON.stringify(response.data, null, 2));
    } catch (error: any) {
        if (error.response) {
            console.log("FAILURE RESPONSE:", error.response.status, JSON.stringify(error.response.data, null, 2));
        } else {
            console.log("ERROR:", error.message);
        }
    }
}

test();
