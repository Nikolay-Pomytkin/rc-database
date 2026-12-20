const store = new Map<string, string>();

const database = Bun.serve({
  port: 4000,
  routes: {
    "/set": (req) => {
      const entries = [...new URL(req.url).searchParams.entries()];
      if (entries.length === 0) {
        return new Response("Expected /set?somekey=somevalue\n", { status: 400 });
      }
      for (const [key, value] of entries) {
        console.log(`Set ${key} to ${value}`);
        store.set(key, value);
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
      console.log(`Retrieved ${value}`);
      return new Response(value);
    },
  },
  fetch() {
    return new Response("Use /set?somekey=somevalue or /get?key=somekey", { status: 404 });
  },
});

console.log(`Listening on ${database.url}`);
