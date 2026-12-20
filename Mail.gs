function doPost(e) {
  const response = ok => ContentService.createTextOutput(JSON.stringify({ok})).setMimeType(ContentService.MimeType.JSON);
  try {
    const {body, signature} = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('OTP_KEY');
    if (!key || typeof body !== 'string' || body.length > 1024) return response(false);
    const expected = Utilities.base64Encode(Utilities.computeHmacSha256Signature(body, key));
    if (signature !== expected) return response(false);
    const {email, role, code, issued} = JSON.parse(body);
    if (!Number.isSafeInteger(issued) || Math.abs(Date.now()/1000-issued)>60 ||
        !/^[^\s,;<>@]+@[^\s,;<>@]+$/.test(email) || !/^[0-9]{6}$/.test(code) ||
        !['STUDENT','COMPANY'].includes(role)) return response(false);
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(3000)) return response(false);
    try {
      const cache = CacheService.getScriptCache();
      if (cache.get(signature) || MailApp.getRemainingDailyQuota()<1) return response(false);
      const account = role === 'STUDENT' ? 'student' : 'recruiter';
      MailApp.sendEmail({
        to: email,
        name: 'AITD Placement Portal',
        subject: 'Verify your placement portal email',
        body: 'Your ' + account + ' registration code is ' + code + '. It expires in five minutes.\n\nEnter it only at https://aitd-placement-portal.onrender.com/register. Never share this code. If you did not request it, ignore this email.'
      });
      cache.put(signature, 'sent', 180);
      return response(true);
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return response(false);
  }
}
