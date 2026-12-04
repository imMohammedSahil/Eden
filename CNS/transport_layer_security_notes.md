# Chapter 5: Transport-Level Security — Textbook Study Notes & PPT Outline

> **Purpose:** Structured, textbook-aligned study notes covering **Sections 5.3 (TLS), 5.4 (HTTPS), and 5.5 (SSH)** (pages 156–172) for generating presentation slides.

---

## Slide Group 1: Transport Layer Security (TLS) — Overview & Record/MAC (Sec 5.3)

### 1.1 What is TLS?
* **Standard:** Defined in **RFC 5246** as an IETF Internet standard evolution of **SSLv3**.
* **Version Numbering:** Uses the same Record Format header as SSLv3, but sets **major version = 3, minor version = 3** (representing TLS 1.2).

### 1.2 Message Authentication Code (MAC) in TLS
TLS differs from SSLv3 in both the MAC algorithm and the fields included:
* **Algorithm:** Uses **HMAC** (RFC 2104):
  $$\text{HMAC}_K(M) = H\big[(K^+ \oplus \text{opad}) \parallel H[(K^+ \oplus \text{ipad}) \parallel M]\big]$$
  * $H$: Embedded hash function (**MD5** or **SHA-1**).
  * $M$: Input message.
  * $K^+$: Secret key left-padded with zeros to match the 512-bit hash block size.
  * $\text{ipad}$: `0x36` repeated 64 times (512 bits).
  * $\text{opad}$: `0x5C` repeated 64 times (512 bits).
  * *SSLv3 vs. TLS:* SSLv3 concatenates padding bytes with the secret key instead of XORing; security level is comparable.
* **MAC Scope:** Computed over:
  ```
  MAC(MAC_write_secret, seq_num || TLSCompressed.type || TLSCompressed.version || TLSCompressed.length || TLSCompressed.fragment)
  ```
  * Unlike SSLv3, TLS explicitly includes `TLSCompressed.version` in the MAC calculation.

---

## Slide Group 2: TLS Pseudorandom Function (PRF) & Key Material (Sec 5.3)

### 2.1 Data Expansion Function (`P_hash`) & `PRF`
* **Purpose:** Expands a small shared secret into arbitrary-length key/validation blocks while resisting hash/MAC attacks.
* **`P_hash` Definition:**
  ```
  P_hash(secret, seed) = HMAC_hash(secret, A(1) || seed) ||
                         HMAC_hash(secret, A(2) || seed) ||
                         HMAC_hash(secret, A(3) || seed) || ...
  ```
  Where `A(0) = seed` and `A(i) = HMAC_hash(secret, A(i - 1))`.
  * *Diagram note (Fig 5.7):* Chained HMAC blocks where each `A(i)` feeds both into the next `A(i+1)` HMAC and (concatenated with `seed`) into an output HMAC block using `Secret`.
  * *Example:* Generating 64 bytes requires 4 iterations of `P_SHA-1` (80 bytes produced, last 16 discarded) or 4 iterations of `P_MD5` (64 bytes produced). Each iteration runs HMAC twice (4 underlying hash executions).
* **PRF Formula:**
  ```
  PRF(secret, label, seed) = P_hash(S1, label || seed)
  ```
  Combines a secret, an identifying ASCII label, and a seed to produce arbitrary-length pseudorandom output.

### 2.2 Cryptographic Computations & Padding
* **Master Secret (48 bytes):**
  ```
  master_secret = PRF(pre_master_secret, "master secret", ClientHello.random || ServerHello.random)
  ```
* **Key Block (MAC secrets, encryption keys, IVs):**
  ```
  key_block = PRF(master_secret, "key expansion", SecurityParameters.server_random || SecurityParameters.client_random)
  ```
* **Variable Padding:**
  * SSLv3 adds only the minimum padding needed to reach a cipher block multiple.
  * TLS allows **any padding length up to 255 bytes** that yields a multiple of the block size (e.g., if `plaintext + MAC + padding_length` = 79 bytes with an 8-byte block, padding can be 1, 9, 17, ..., up to 249 bytes). This helps defend against length-based traffic analysis.

---

## Slide Group 3: TLS Alerts, Cipher Suites & Handshake Hashes (Sec 5.3)

### 3.1 TLS Alert Codes
* Supports all SSLv3 alerts **except `no_certificate`**.
* **Fatal Alerts added in TLS:**
  * `record_overflow` — Payload exceeds $2^{14} + 2048$ bytes (ciphertext) or $2^{14} + 1024$ bytes (decrypted).
  * `unknown_ca` — Certificate chain received, but CA is unknown/untrusted.
  * `access_denied` — Valid certificate, but access control rejected the negotiation.
  * `decode_error` — Message malformed (field out of range or wrong length).
  * `protocol_version` — Recognized protocol version, but unsupported.
  * `insufficient_security` — Server requires stronger ciphers than the client supports.
  * `unsupported_extension` — Client received an unexpected server hello extension.
  * `internal_error` — Internal failure unrelated to peer/protocol correctness.
  * `decrypt_error` — Handshake cryptographic operation (signature, key exchange, or finished check) failed.
* **Non-Fatal / Remaining Alerts:**
  * `user_canceled` — Handshake canceled for a non-protocol reason.
  * `no_renegotiation` (always a warning) — Sender cannot renegotiate after a hello request or initial handshake.

### 3.2 Cipher Suites, Client Certificates & Handshake Verification
* **Cipher Suites:** Supports all SSLv3 key exchange and symmetric encryption algorithms **except Fortezza**.
* **Client Certificate Types:** `rsa_sign`, `dss_sign`, `rsa_fixed_dh`, `dss_fixed_dh`, plus `rsa_ephemeral_dh` and `dss_ephemeral_dh` (no `fortezza_kea`; `rsa_sign`/`dss_sign` are used to sign ephemeral Diffie-Hellman parameters).
* **`Certificate_Verify`:** MD5 and SHA-1 hashes are computed **only over `handshake_messages`** (unlike SSLv3, which also hashed `master_secret` and pads).
* **`Finished` Message:**
  ```
  PRF(master_secret, finished_label, MD5(handshake_messages) || SHA-1(handshake_messages))
  ```
  where `finished_label` is `"client finished"` or `"server finished"`.

---

## Slide Group 4: HTTPS — HTTP Over SSL/TLS (Sec 5.4)

### 4.1 Overview & Protected Data
* **Definition:** Combination of HTTP and SSL/TLS (**RFC 2818**).
* **Ports:** Standard HTTP uses **port 80**; HTTPS uses **port 443** (`https://`).
* **Encrypted Elements:**
  1. Requested document URL
  2. Document contents
  3. Browser form contents filled by user
  4. Cookies (client $\leftrightarrow$ server)
  5. HTTP header contents

### 4.2 Connection Initiation (3 Layers of Awareness)
1. **HTTP level:** Client requests a connection to the next layer.
2. **Transport/TCP level:** Next lowest layer (TCP, or TLS/SSL).
3. **TLS level:** Establishes a TLS session between TLS client and server (a session can support 1+ connections).
* *Flow:* Connect to port 443 $\rightarrow$ complete TLS handshake $\rightarrow$ send first HTTP request as TLS application data.

### 4.3 Connection Closure
* **HTTP-level signal:** `Connection: close` header indicates connection closes after the current record.
* **Proper TLS closure:** Both sides exchange TLS `close_notify` alerts before closing the underlying TCP connection.
* **Incomplete close:** A side sends `close_notify` and closes TCP without waiting for the peer's `close_notify` (session reuse is still possible if all message data was received).
* **Unannounced TCP termination:** If TCP closes without `close_notify` and without `Connection: close`, it may indicate a bug, network drop, or **truncation attack**—the client should raise a security warning.

---

## Slide Group 5: Secure Shell (SSH) — Architecture & Trust Models (Sec 5.5)

### 5.1 What is SSH?
* Secure, lightweight protocol replacing insecure remote login tools (**TELNET**, rlogin) and supporting file transfer and email.
* **SSH2** is standardized in **IETF RFCs 4250–4256**.

### 5.2 SSH Protocol Stack (Fig 5.8, running over TCP/IP)
1. **SSH Transport Layer Protocol:** Server authentication, confidentiality, integrity with **forward secrecy**, and optional compression.
2. **SSH User Authentication Protocol:** Authenticates the client user to the server.
3. **SSH Connection Protocol:** Multiplexes multiple logical communication channels over a single underlying SSH tunnel.

### 5.3 Transport Layer Host Keys & Trust Models (RFC 4251)
* Server authentication happens at the transport layer using the server's public/private **host key pair**.
* **Two Trust Models:**
  1. **Local host-key database:** Client stores `hostname -> public host key` locally. No CA or third party needed, but hard to maintain at scale.
  2. **CA-certified host keys:** Client only needs trusted CA root keys to verify any host key signed by an accepted CA. Easier client maintenance, but requires a central authority to certify every host key.

---

## Slide Group 6: SSH Transport Layer — Packet Exchange & Formation (Sec 5.5)

### 6.1 Packet Format & Formation (Fig 5.10)
* **Fields:**
  * `Packet length` (bytes, excluding packet length and MAC fields)
  * `Padding length`
  * `Payload` (compressed if compression is negotiated, then encrypted)
  * `Random padding` (4–255 bytes; makes total encrypted length excluding MAC a multiple of cipher block size or 8 bytes)
  * `MAC` (computed over `implicit 32-bit sequence_number || unencrypted_packet`, starting at sequence `0`; not encrypted)

### 6.2 Transport Layer Exchange Sequence (Fig 5.9)
1. **Establish TCP Connection**
2. **Identification String Exchange:** `SSH-protoversion-softwareversion SP comments CR LF` (e.g., `SSH-2.0-billsSSH_3.6.3q3<CR><LF>`)
3. **Algorithm Negotiation (`SSH_MSG_KEXINIT`):** Both sides send ordered preference lists (key exchange, encryption, MAC, compression). Client's first listed algorithm supported by server is chosen.
4. **Diffie-Hellman Key Exchange (RFC 2409):**
   * Shared public parameters: safe prime $p$, generator $g$ of subgroup $\text{GF}(p)$ of order $q$.
   * Client picks random $x \in (1, q)$, sends $e = g^x \bmod p$.
   * Server picks random $y \in (0, q)$, computes $f = g^y \bmod p$, shared secret $K = e^y \bmod p$, and exchange hash $H = \text{hash}(V_C \parallel V_S \parallel I_C \parallel I_S \parallel K_S \parallel e \parallel f \parallel K)$.
   * Server signs $H$ with its private host key to produce $s$, and sends $(K_S \parallel f \parallel s)$ to client.
   * Client verifies $K_S$ is server's host key, computes $K = f^x \bmod p$ and $H$, and verifies signature $s$.
   * $H$ serves as the permanent **session identifier** for this connection.
5. **End of Key Exchange (`SSH_MSG_NEWKEYS`):** Both sides switch to newly derived keys.
6. **Service Request (`SSH_MSG_SERVICE_REQUEST`):** Requests User Authentication or Connection Protocol.

### 6.3 Supported Algorithms (Table 5.3) & Key Generation
* **Ciphers:** `3des-cbc` *(Required)*, `aes128-cbc` *(Recommended)*; also `blowfish-cbc`, `twofish256/192/128-cbc`, `aes256/192-cbc`, `Serpent256/192/128-cbc`, `arcfour`, `cast128-cbc`.
* **MAC:** `hmac-sha1` *(Required, 20B)*, `hmac-sha1-96` *(Recommended, 12B)*, `hmac-md5` (16B), `hmac-md5-96` (12B).
* **Compression:** `none` *(Required)*, `zlib` (RFC 1950/1951).
* **Key Derivation:** Computed using negotiated `HASH(K || H || tag || session_id)`:
  * `"A"`: Initial IV (client $\rightarrow$ server)
  * `"B"`: Initial IV (server $\rightarrow$ client)
  * `"C"`: Encryption key (client $\rightarrow$ server)
  * `"D"`: Encryption key (server $\rightarrow$ client)
  * `"E"`: Integrity key (client $\rightarrow$ server)
  * `"F"`: Integrity key (server $\rightarrow$ client)

---

## Slide Group 7: SSH User Authentication & Connection Protocols (Sec 5.5)

### 7.1 User Authentication Protocol
* **Core Messages:**
  * `SSH_MSG_USERAUTH_REQUEST (50)`: Contains `user name`, `service name`, `method name`, and method-specific fields.
  * `SSH_MSG_USERAUTH_FAILURE (51)`: Contains `name-list` (remaining allowed methods) and `partial success` (boolean).
  * `SSH_MSG_USERAUTH_SUCCESS (52)`: Single-byte success signal.
* **Message Flow:**
  1. Client sends request with method `none`.
  2. Server validates username (returns failure with `partial success = false` if invalid, or lists acceptable methods if valid).
  3. Client tries an allowed method; if multi-factor auth is needed, server returns failure with `partial success = true` and prompts for next method.
  4. Once all required methods pass, server sends `SSH_MSG_USERAUTH_SUCCESS`.
* **Authentication Methods:**
  * `publickey`: Client sends public key and a signature generated with its private key.
  * `password`: Client sends plaintext password (protected by Transport Layer encryption).
  * `hostbased`: Client host authenticates on behalf of its user via the host's private key.

### 7.2 Connection Protocol & Channels (Fig 5.11)
* **Multiplexing:** Runs over the authenticated tunnel to manage multiple independent **channels** with window-based flow control.
* **Channel Lifecycle:**
  1. **Open:** `SSH_MSG_CHANNEL_OPEN` (channel type, sender channel, initial window size, max packet size) $\rightarrow$ `SSH_MSG_CHANNEL_OPEN_CONFIRMATION` (or `SSH_MSG_CHANNEL_OPEN_FAILURE`).
  2. **Data Transfer:** `SSH_MSG_CHANNEL_DATA` (recipient channel + data block).
  3. **Close:** `SSH_MSG_CHANNEL_CLOSE`.
* **4 Channel Types:**
  * `session`: Remote program execution (shell, file transfer, email, system command, subsystem).
  * `x11`: X Window System GUI forwarding.
  * `forwarded-tcpip`: Remote port forwarding.
  * `direct-tcpip`: Local port forwarding.

---

## Slide Group 8: SSH Port Forwarding / Tunneling (Sec 5.5, Fig 5.12)

### 8.1 Core Concept
* Wraps insecure TCP traffic (e.g., POP3 on port 110, SMTP on port 25) inside an encrypted SSH tunnel between SSH entities (ports $a$ and $b$), transparently linking client port $x$ to server port $y$.

### 8.2 Local Port Forwarding (Client-Side Hijacking)
* *Use case:* Securely access a remote service (e.g., POP3 mail server on port 110).
* **Steps:**
  1. Client opens SSH connection to remote server.
  2. Client configures SSH to listen on an unused local port (e.g., `9999`) for traffic destined to remote port `110`.
  3. Client app connects to local port `9999`; SSH encrypts and tunnels bits to the SSH server.
  4. SSH server decrypts and forwards plaintext to mail server port `110` (and reverses the path for responses).

### 8.3 Remote Port Forwarding (Bypassing Incoming Firewall)
* *Use case:* Access a work server behind a firewall from a home computer.
* **Steps:**
  1. From the **work computer**, initiate an outgoing SSH connection to the **home computer** (allowed by firewall).
  2. Configure the SSH server to listen on a local work port (e.g., `22`) and forward traffic across the tunnel to a remote port on the home machine (e.g., `2222`).
  3. On the **home computer**, connect to local port `2222` to reach the work server's port `22` through the encrypted tunnel.
