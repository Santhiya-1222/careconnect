const fs = require('fs');
const FormData = require('form-data');
const fetch = require('node-fetch');

(async () => {
  const token = process.env.ADMIN_TOKEN || '';
  if (!token) return console.error('Set ADMIN_TOKEN env var to the admin JWT');
  const form = new FormData();
  form.append('file', fs.createReadStream('..\\test_users.csv'));
  try {
    const headers = Object.assign({ Authorization: 'Bearer ' + token }, form.getHeaders());
  const res = await fetch('http://localhost:5000/api/admin/import-users', { method: 'POST', headers, body: form });
    console.log(await res.text());
    console.log('STATUS:' + res.status);
  } catch (err) {
    console.error(err);
  }
})();