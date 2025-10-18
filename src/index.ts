import express from "express"
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const app = express()
app.use(express.json())


app.get("/healthcheck", (req, res) => {
    res.status(200).json({ message: "HealthCheck working Properly!!" })
})
app.post("/identify", async (req, res) => {
    const { email, phoneNumber } = req.body;
    if (!email || email == null || !phoneNumber || !phoneNumber == null) {
        return res.status(200).json({ message: "email and phoneNumber not provided correctly" })
    }
    const data = await prisma.contact.findMany({
        where: {
            OR: [
                {
                    email: email
                },
                {
                    phoneNumber: phoneNumber
                },
            ],
        },
    })
    console.log("data is thsi ", data);

    if (!data || data.length == 0) {
        const newData = await prisma.contact.create({
            data: {
                email,
                phoneNumber,
                linkPrecedence: "primary"

            }
        })
        return res.status(200).json({ message: "new user created successfully", newData })
    }

    // return res.status(200).json({ message: "no data is there" })

    if (data && data.length == 1) {
        const newSecondayData = await prisma.contact.create({
            data: {
                email,
                phoneNumber,
                linkedId: data[0].id,
                linkPrecedence: "secondary"
            }
        })
        return res.status(200).json({ message: "new user created successfully", newSecondayData })
    }

    const onlyPrimaryArray = await prisma.contact.findMany({
        where: {
            linkPrecedence: "primary"
        }
    })
    console.log("onlyprimsary", onlyPrimaryArray);
    const newSortedArray = onlyPrimaryArray.sort((a, b) => {
        const aCreatedAt = new Date(a.createdAt);
        const bCreatedAt = new Date(b.createdAt);
        return aCreatedAt.getTime() - bCreatedAt.getTime();
    });
    const firstElementId = newSortedArray[0].id
    // console.log('newsortedarray', newSortedArray[1]);

    for (let i = 1; i < newSortedArray.length; i++) {
        console.log("i am here", newSortedArray[i]);

        newSortedArray[i].linkedId = firstElementId;
        newSortedArray[i].linkPrecedence = "secondary";
    }


    return res.status(200).json({ message: "something is working", newSortedArray })

})

app.listen(8000, () => console.log("Server started on port 8000")
)