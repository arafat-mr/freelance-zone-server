require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 3000;
const app = express();

app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@mydatabase.9tcbic6.mongodb.net/?retryWrites=true&w=majority&appName=MyDataBase`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // await client.connect();

    const tasksCollection = client.db("tasksDB").collection("tasks");

    //  get

    app.get("/tasks", async (req, res) => {
      const { limit } = req.query;

      const cursor =
        limit === "all"
          ? tasksCollection.find().sort({ deadline: 1 })
          : tasksCollection.find().sort({ deadline: 1 }).limit(6);

      const result = await cursor.toArray();
      res.send(result);
    });

    //  post

    app.post("/tasks", async (req, res) => {
      const newTask = req.body;
      console.log(newTask);

      const result = await tasksCollection.insertOne(newTask);
      res.send(result);
    });

    // get single 
    app.get('/tasks/:id',async(req,res)=>{
      const id= req.params.id
      const query= {_id: new ObjectId(id)}
      const result= await tasksCollection.findOne(query)
      res.send(result)
    })

   

app.put('/tasks/:id',async(req,res)=>{
  const id = req.params.id
  const filter = {_id: new ObjectId(id)}
  const options={upsert: true}
  const updatedTasks= req.body
  const updatedDoc={
    $set : updatedTasks
  }

  const result= await tasksCollection.updateOne(filter,updatedDoc,options)

  res.send(result)
})



//  delete 

app.delete('/tasks/:id',async(req,res)=>{
  const id= req.params.id

  const query = {_id : new ObjectId(id)}

  const result=await tasksCollection.deleteOne(query)

  res.send(result)
})

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("App is running okayyy");
});

app.listen(port, () => {
  console.log("App is running on port ", port);
});
