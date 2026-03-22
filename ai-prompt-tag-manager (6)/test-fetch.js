async function test() {
  try {
    const res = await fetch('https://danbooru.donmai.us/tags.json?search[category]=1&limit=1000&search[order]=count');
    console.log('Status:', res.status);
    const json = await res.json();
    console.log('Count:', json.length);
    if (json.length > 0) {
      console.log('First:', json[0].name, json[0].post_count);
    }
  } catch (e) {
    console.error('Direct error:', e);
  }
}

test();
