import { packager } from "@electron/packager";
import {
  flipFuses,
  getCurrentFuseWire,
  FuseState,
  FuseVersion,
  FuseV1Options as F,
} from "@electron/fuses";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  copyFileSync,
  rmSync,
  lstatSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { resolve, join, dirname } from "node:path";
import assert from "node:assert/strict";
import manifest from "../package.json" with { type: "json" };

const platform = process.argv[2];
assert(["darwin", "win32"].includes(platform));
const mac = platform === "darwin";
const signed = process.argv.includes("--signed");
if (signed) {
  assert.equal(process.platform, platform, "Sign on the target OS");
  if (mac) {
    assert(
      process.env.MAC_IDENTITY?.startsWith("Developer ID Application: "),
      "Developer ID Application required",
    );
    assert(
      process.env.NOTARY_PROFILE,
      "Set NOTARY_PROFILE to a notarytool Keychain profile",
    );
  } else {
    assert(
      /^[a-f0-9]{40}$/i.test(process.env.WIN_CERT_SHA1),
      "Set WIN_CERT_SHA1 to the certificate thumbprint",
    );
  }
}
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: "inherit" });
const staging = mkdtempSync(join(tmpdir(), "arcane-stage-"));
const dir = join(staging, "game");
const name = "Arcane Table";
let output;
try {
  const files = execFileSync("git", ["ls-files", "-z", "src"], {
    encoding: "utf8",
  })
    .split("\0")
    .filter((file) => /\.(js|css)$/.test(file));
  files.push(
    "package.json",
    "index.html",
    "README.md",
    "style.css",
    "vendor/three.module.js",
    "electron/main.cjs",
  );
  for (const file of files) {
    assert(lstatSync(file).isFile());
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    copyFileSync(file, join(dir, file));
  }
  [output] = await packager({
    dir,
    tmpdir: staging,
    name,
    platform,
    arch: mac ? "arm64" : "x64",
    appBundleId: "com.arcanetable.game",
    appVersion: manifest.version,
    electronVersion: manifest.devDependencies.electron,
    icon: resolve(mac ? "build/icon.icns" : "build/icon.ico"),
    out: resolve(signed ? "release/pending" : "release"),
    asar: true,
    prune: false,
    overwrite: true,
    osxSign: false,
  });
} finally {
  rmSync(staging, { recursive: true, force: true });
}
const binary = join(output, name + (mac ? ".app" : ".exe"));
const archive = join(
  mac ? join(binary, "Contents/Resources") : join(output, "resources"),
  "app.asar",
);
run(process.execPath, "scripts/verify-package.mjs", archive);
const policy = {
  [F.RunAsNode]: false,
  [F.EnableNodeOptionsEnvironmentVariable]: false,
  [F.EnableNodeCliInspectArguments]: false,
  [F.EnableEmbeddedAsarIntegrityValidation]: true,
  [F.OnlyLoadAppFromAsar]: true,
};
await flipFuses(binary, { version: FuseVersion.V1, ...policy });
const wire = await getCurrentFuseWire(binary);
for (const [key, enabled] of Object.entries(policy)) {
  assert.equal(
    wire[key],
    enabled ? FuseState.ENABLE : FuseState.DISABLE,
    F[key],
  );
}

if (mac) {
  if (signed) {
    const { sign } = await import("@electron/osx-sign");
    await sign({
      app: binary,
      identity: process.env.MAC_IDENTITY,
      platform: "darwin",
      type: "distribution",
      optionsForFile: () => ({ hardenedRuntime: true }),
    });
    const upload = join(output, "submit.zip");
    run("ditto", "-c", "-k", "--keepParent", binary, upload);
    run(
      "xcrun",
      "notarytool",
      "submit",
      upload,
      "--keychain-profile",
      process.env.NOTARY_PROFILE,
      "--wait",
    );
    run("xcrun", "stapler", "staple", binary);
    run("xcrun", "stapler", "validate", binary);
    run("spctl", "--assess", "--type", "execute", binary);
  } else {
    run("codesign", "--force", "--deep", "--sign", "-", binary);
  }
  run("codesign", "--verify", "--deep", "--strict", binary);
} else if (signed) {
  run(
    "signtool.exe",
    "sign",
    "/sha1",
    process.env.WIN_CERT_SHA1,
    "/fd",
    "SHA256",
    "/tr",
    "http://timestamp.digicert.com",
    "/td",
    "SHA256",
    binary,
  );
  run("signtool.exe", "verify", "/pa", "/all", "/tw", binary);
}
console.log(
  signed
    ? "Verified publisher signature"
    : "Test build without a publisher signature",
  binary,
);
