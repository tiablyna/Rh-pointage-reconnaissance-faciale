"""Déchiffrement AES-256-GCM (même format que le backend Node)."""
import base64
import json
import os

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

_aes = AESGCM(bytes.fromhex(os.environ["FACE_KEY"]))


def dechiffrer_vecteur(texte, employe_id):
    brut = base64.b64decode(texte)
    iv, tag, donnees = brut[:12], brut[12:28], brut[28:]
    return json.loads(_aes.decrypt(iv, donnees + tag, str(employe_id).encode()))
