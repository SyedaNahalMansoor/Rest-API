import express from 'express';
// const user = require ('./MOCK_DATA.json')
import users from "./MOCK_DATA.json" with { type: "json" };
import fs from "fs";
import Joi from "joi";

const userSchema = Joi.object({
  first_name: Joi.string().min(2).required(),
  email: Joi.string().email().required(),
  gender: Joi.string().valid("Male", "Female", "Other").required()
});


const app = express();
const PORT = 8000;

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

//Routes 

app.get ('/users' , (req , res) => {
    const html = `
    <ul>
    ${users.map((user) => `
        <li>${user.first_name}</li>
        <li>${user.email}</li>
        <li>${user.gender}</li>`
    ) .join("")}
    </ul>`;
    res.send(html);
});

app.get ("/api/users" , (req , res) => {
    return res.json(users);
});

app
  .route("/api/users/:id")
  .get((req, res) => {
    const id = Number(req.params.id);
    const user = users.find(user => user.id === id);
    return res.json(user);
  })

  .patch((req, res) => {
  const id = Number(req.params.id);

  const userIndex = users.findIndex(user => user.id === id);
  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  const { error, value } = userSchema.validate(req.body, {
    presence: "optional"
  });

  if (error) {
    return res.status(400).json({
      message: "Validation failed",
      error: error.details[0].message
    });
  }

  users[userIndex] = {
    ...users[userIndex],
    ...value
  };

  fs.writeFile("./MOCK_DATA.json", JSON.stringify(users), () => {
    return res.json({ status: "updated", user: users[userIndex] });
  });
  })

  .delete((req, res) => {
  const id = Number(req.params.id);
  const userIndex = users.findIndex(user => user.id === id);

  if (userIndex === -1) {
    return res.status(404).json({ message: "User not found" });
  }

  users.splice(userIndex, 1);
  fs.writeFile("./MOCK_DATA.json", JSON.stringify(users), () => {
    return res.json({ status: "deleted", id });
  });
  });

  app.post("/api/users", (req, res) => {
  const { error, value } = userSchema.validate(req.body);

  if (error) {
    return res.status(400).json({
      message: "Validation failed",
      error: error.details[0].message
    });
  }
  const newId = users.length
  ? users[users.length - 1].id + 1
  : 1;
  const newUser = { ...req.body, id: newId };

  users.push(newUser);
  
  fs.writeFile("./MOCK_DATA.json", JSON.stringify(users), () => {
    return res.json({ status: "success", user: newUser });
  });

});

app.listen(PORT , () => console.log(`Server started at PORT ${PORT}`) )