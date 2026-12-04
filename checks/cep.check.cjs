const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function tela(fetch) {
    const elementos = {};
    for (const id of ["consulta-cep", "cep", "buscar-cep", "usar-endereco", "resultado-cep", "local", "form"]) {
        elementos[id] = {
            value: "", textContent: "", hidden: true, disabled: false, maxLength: 120,
            eventos: {}, addEventListener(tipo, fn) { this.eventos[tipo] = fn; }, focus() {},
        };
    }
    elementos.cep.form = elementos.form;
    vm.runInNewContext(fs.readFileSync("static/cep.js", "utf8"), {
        document: { getElementById: id => elementos[id] },
        fetch, AbortController, setTimeout, clearTimeout,
    });
    return elementos;
}

async function main() {
    const dados = { logradouro: "Praça da Sé", bairro: "Sé", localidade: "São Paulo", uf: "SP" };
    let chamadas = 0;
    const el = tela(async url => {
        chamadas++;
        assert.equal(url, "https://viacep.com.br/ws/01001000/json/");
        return { ok: true, json: async () => dados };
    });
    el.local.value = "Auditório";
    for (const invalido of ["", "123", "01001A000", "010010000"]) {
        el.cep.value = invalido;
        await el["buscar-cep"].eventos.click();
        assert.match(el["resultado-cep"].textContent, /8 dígitos/);
    }
    assert.equal(chamadas, 0);
    for (const cep of ["01001-000", "01001000"]) {
        el.cep.value = cep;
        await el["buscar-cep"].eventos.click();
        assert.match(el["resultado-cep"].textContent, /Praça da Sé, Sé, São Paulo\/SP/);
        assert.equal(el["usar-endereco"].hidden, false);
    }
    assert.equal(el.local.value, "Auditório");
    el["usar-endereco"].eventos.click();
    assert.equal(el.local.value, "Praça da Sé, Sé, São Paulo/SP");
    el.form.eventos.reset();
    assert.equal(el["resultado-cep"].textContent, "");
    assert.equal(el["usar-endereco"].hidden, true);

    for (const [resposta, mensagem] of [
        [{ ok: true, json: async () => ({ erro: true }) }, /não encontrado/],
        [{ ok: false }, /Não foi possível/],
        [{ ok: true, json: async () => null }, /Não foi possível/],
        [{ ok: true, json: async () => { throw Error(); } }, /Não foi possível/],
        [{ ok: true, json: async () => ({ ...dados, logradouro: "a".repeat(121) }) }, /Endereço longo/],
        [null, /Não foi possível/],
    ]) {
        const pagina = tela(async () => { if (!resposta) throw Error(); return resposta; });
        pagina.cep.value = "01001000";
        await pagina["buscar-cep"].eventos.click();
        assert.match(pagina["resultado-cep"].textContent, mensagem);
        assert.equal(pagina["usar-endereco"].hidden, true);
        assert.equal(pagina["buscar-cep"].disabled, false);
        assert.equal(pagina.local.value, "");
    }
    console.log("Consulta de CEP: verificações passaram.");
}
main().catch(erro => { console.error(erro); process.exitCode = 1; });
