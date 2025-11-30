function bin(v, bits) {
  return (Number(v) >>> 0).toString(2).padStart(bits, "0");
}

const regMap = {
  "$zero": 0, "$0": 0,
  "$t0": 8, "$t1": 9, "$t2": 10, "$t3": 11,
  "$s0": 16, "$s1": 17, "$s2": 18, "$s3": 19
};

function R(r) {
  return regMap[r] ?? Number(r.replace("$", ""));
}

function IM(v) {
  return Number(v);
}

function HEX(binary) {
  return "0x" + parseInt(binary, 2).toString(16).padStart(8, "0");
}

function translate(line) {
  line = line.replace(/[\u200B-\u200D\uFEFF]/g, "");
  if (line.trim().length === 0) return "";

  let p = line.replace(/,/g, " ").trim().split(/\s+/);
  let op = p[0].toLowerCase();

  if (op === "add" || op === "sub") {
    let rd = R(p[1]), rs = R(p[2]), rt = R(p[3]);
    let funct = op === "add" ? 32 : 34;
    let b = "000000" + bin(rs,5) + bin(rt,5) + bin(rd,5) + "00000" + bin(funct,6);
    return b + " | HEX: " + HEX(b);
  }

  if (op === "addi") {
    let rt = R(p[1]), rs = R(p[2]), im = IM(p[3]);
    let b = "001000" + bin(rs,5) + bin(rt,5) + bin(im,16);
    return b + " | HEX: " + HEX(b);
  }

  if (op === "lw" || op === "sw") {
    let rt = R(p[1]);
    let m = p[2].match(/(.+)\((.+)\)/);
    if (!m) return "ERROR → " + line;
    let off = IM(m[1]), rs = R(m[2]);
    let opcode = op === "lw" ? "100011" : "101011";
    let b = opcode + bin(rs,5) + bin(rt,5) + bin(off,16);
    return b + " | HEX: " + HEX(b);
  }

  if (op === "beq") {
    let rs = R(p[1]), rt = R(p[2]), im = IM(p[3]);
    let b = "000100" + bin(rs,5) + bin(rt,5) + bin(im,16);
    return b + " | HEX: " + HEX(b);
  }

  if (op === "j") {
    let addr = IM(p[1]);
    let b = "000010" + bin(addr,26);
    return b + " | HEX: " + HEX(b);
  }

  return "ERROR → " + line;
}

document.getElementById("go").onclick = () => {
  let lines = document.getElementById("input").value.split("\n");
  let out = lines.map(l => translate(l)).join("\n");
  document.getElementById("output").value = out;
};

document.getElementById("clear").onclick = () => {
  document.getElementById("input").value = "";
  document.getElementById("output").value = "";
};

document.getElementById("sample").onclick = () => {
  document.getElementById("input").value =
`ADD $t0, $t1, $t2
ADDI $t0, $t1, 10
LW $t0, 4($t1)
BEQ $t0, $t1, 16
J 1024`;
};
