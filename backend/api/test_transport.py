import json
import os
from io import BytesIO
from unittest.mock import patch
from django.test import SimpleTestCase
from .registration import DeliveryUnavailable, deliver


class TransportTests(SimpleTestCase):
    @patch.dict(os.environ, {'OTP_KEY':'k'*40, 'OTP_SCRIPT_URL':'https://script.google.com/macros/s/test/exec'})
    @patch('api.registration.urlopen')
    def test_delivery_requires_acknowledgement(self, send):
        for data in (b'{"ok":false}', b'<html>Login required</html>', b'{}'):
            send.return_value = BytesIO(data)
            send.return_value.status = 200
            with self.assertRaises(DeliveryUnavailable):
                deliver('person@example.org', 'STUDENT', '012345')
        send.return_value = BytesIO(b'{"ok":true}')
        send.return_value.status = 200
        deliver('person@example.org', 'COMPANY', '012345')
        request = send.call_args.args[0]
        envelope = json.loads(request.data)
        self.assertNotIn(b'k'*40, request.data)
        self.assertEqual(json.loads(envelope['body'])['code'], '012345')
        self.assertEqual(json.loads(envelope['body'])['role'], 'COMPANY')

    @patch.dict(os.environ, {'OTP_KEY':''})
    @patch('api.registration.urlopen')
    def test_no_key(self, send):
        with self.assertRaises(DeliveryUnavailable):
            deliver('person@example.org', 'STUDENT', '000001')
        send.assert_not_called()
