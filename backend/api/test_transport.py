import json
import os
from io import BytesIO
from unittest.mock import patch
from django.test import SimpleTestCase
from .registration import DeliveryUnavailable, deliver


@patch.dict(os.environ, {'MAILJET_API_KEY':'test-key', 'MAILJET_SECRET_KEY':'test-secret',
                         'MAILJET_SENDER_EMAIL':'sender@example.org'})
class TransportTests(SimpleTestCase):
    @patch('api.registration.urlopen')
    def test_delivery_requires_acknowledgement(self, send):
        for data in (b'{"Messages":[{"Status":"error"}]}', b'<html>Login</html>', b'{}',
                     b'{"Messages":[]}', b'{"Messages":[{"Status":"success"}]}'):
            send.return_value = BytesIO(data)
            send.return_value.status = 200
            with self.assertRaises(DeliveryUnavailable):
                deliver('person@example.org', 'STUDENT', '012345')
        send.side_effect = TimeoutError()
        with self.assertRaises(DeliveryUnavailable):
            deliver('person@example.org', 'COMPANY', '012345')

    @patch('api.registration.urlopen')
    def test_both_roles(self, send):
        for role, label in [('COMPANY','recruiter'),('STUDENT','student'),('RESET','password reset')]:
            send.return_value = BytesIO(b'{"Messages":[{"Status":"success","To":[{"MessageID":123}]}]}')
            send.return_value.status = 200
            deliver('person@example.org', role, '012345')
            request = send.call_args.args[0]
            self.assertEqual(request.full_url, 'https://api.mailjet.com/v3.1/send')
            self.assertTrue(request.get_header('Authorization').startswith('Basic '))
            self.assertNotIn(b'test-secret', request.data)
            message, = json.loads(request.data)['Messages']
            self.assertEqual(message['To'], [{'Email':'person@example.org'}])
            self.assertIn('012345', message['TextPart'])
            self.assertIn(label, message['TextPart'])

    @patch.dict(os.environ, {'MAILJET_SECRET_KEY':''})
    @patch('api.registration.urlopen')
    def test_no_key(self, send):
        with self.assertRaises(DeliveryUnavailable):
            deliver('person@example.org', 'STUDENT', '000001')
        send.assert_not_called()
