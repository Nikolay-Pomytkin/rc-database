type Type = "string" | "number" | "boolean";

const store = new Map<string, {value: string, type: Type}>();

const parseType = (value: string): Type => {
  if(value === "") {
    return "string";
  }
  if(value === "false" || value === "true"){
    return "boolean";
  }
  if(Number(value)){
    return "number";
  }
  return "string";
}

const database = Bun.serve({
  port: 4000,
  routes: {
    "/set": (req) => {
      const entries = [...new URL(req.url).searchParams.entries()];

      if (entries.length === 0) {
        return new Response("Expected /set?somekey=somevalue\n", { status: 400 });
      }

      for (const [key, value] of entries) {
        console.log(`Attempting to set ${key} to ${value}`);
        const currType = store.get(key)?.type;
        const newType = parseType(value);
        if(currType !== undefined && currType !== newType) {
          console.log("Failed to set");
          return new Response("Invalid type\n", {status: 400});
        }
        store.set(key, {value: value, type: newType} );
      }

      return new Response("OK\n");
    },

    "/get": (req) => {
      const key = new URL(req.url).searchParams.get("key");
      if (key === null) {
        return new Response("Expected /get?key=somekey\n", { status: 400 });
      }
      const value = store.get(key);
      if (value === undefined) {
        return new Response(`No value stored for key "${key}"\n`, { status: 404 });
      }
      console.log(`Retrieved ${value.value}`);
      return new Response(`${value.value}\n`);
    },
  },
  fetch() {
    return new Response("Use /set?somekey=somevalue or /get?key=somekey", { status: 404 });
  },
});

console.log(`Listening on ${database.url}`);
