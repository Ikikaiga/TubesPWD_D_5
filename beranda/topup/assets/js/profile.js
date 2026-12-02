(function () {

    function showToast(message, type) {
        var $toast = $("#toast");
        if (!$toast.length) {
            return;
        }

        $toast.text(message).attr("class", type ? (type + " show") : "show");
        clearTimeout($toast.data("timer"));
        $toast.data("timer", setTimeout(function () {
            $toast.removeClass("show");
        }, 3000));
    }

    /* ===== FOTO PROFIL ===== */

    var FOTO_DIR = "uploads/avatar/";
    var FOTO_MAKS_BYTE = 2 * 1024 * 1024;
    var FOTO_TIPE_OK = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    var usernameSekarang = "";
    var csrfToken = "";

    function tampilkanFoto(namaFile) {
        var $img = $("#avatarImg");
        var $inisial = $("#avatarInit");
        var $btnHapus = $("#btnHapusFoto");

        if (!$img.length || !$inisial.length) {
            return;
        }

        var huruf = (usernameSekarang || "?")
            .trim()
            .charAt(0)
            .toUpperCase();

        $inisial.text(huruf || "?");

        if (namaFile) {
            $img.attr("src", FOTO_DIR + encodeURIComponent(namaFile)).removeClass("hide");
            $inisial.addClass("hide");
            $btnHapus.removeClass("hide");
        } else {
            $img.addClass("hide");
            $inisial.removeClass("hide");
            $btnHapus.addClass("hide");
        }
    }

    function kirimFoto(formData, pesanSukses) {
        var $box = $("#avatarBox");
        var $input = $("#fotoInput");

        $box.addClass("uploading");

        $.ajax({
            url: "upfoto.php",
            type: "POST",
            data: formData,
            processData: false,
            contentType: false,
            dataType: "json"
        })
            .done(function (result) {
                if (!result.success) {
                    showToast(result.message || "Gagal memproses foto", "error");
                    return;
                }

                tampilkanFoto(result.foto);
                showToast(pesanSukses, "success");
            })
            .fail(function () {
                showToast("Gagal terhubung ke server", "error");
            })
            .always(function () {
                $box.removeClass("uploading");
                $input.val("");
            });
    }

    function pilihFoto(file) {
        if (!file) {
            return;
        }

        if (FOTO_TIPE_OK.indexOf(file.type) === -1) {
            showToast("Format foto harus JPG, PNG, WEBP, atau GIF", "error");
            return;
        }

        if (file.size > FOTO_MAKS_BYTE) {
            showToast("Ukuran foto maksimal 2 MB", "error");
            return;
        }

        var formData = new FormData();
        formData.append("aksi", "upload");
        formData.append("csrf", csrfToken);
        formData.append("foto", file);

        kirimFoto(formData, "Foto profil diperbarui");
    }

    function hapusFoto() {
        if (!confirm("Hapus foto profil?")) {
            return;
        }

        var formData = new FormData();
        formData.append("aksi", "hapus");
        formData.append("csrf", csrfToken);

        kirimFoto(formData, "Foto profil dihapus");
    }

    function pasangFotoProfil() {
        $("#btnGantiFoto").click(function () {
            $("#fotoInput").trigger("click");
        });

        $("#fotoInput").change(function () {
            pilihFoto(this.files && this.files[0]);
        });

        $("#btnHapusFoto").click(hapusFoto);

        // Kalau file foto hilang dari server, balik ke huruf inisial
        $("#avatarImg").on("error", function () {
            tampilkanFoto(null);
        });
    }

    function loadProfile() {
        $.getJSON("getacc.php", function (result) {
            if (!result.success) {
                window.location.href = "../../Login/Login.xhtml";
                return;
            }

            var data = result.data;

            csrfToken = result.csrf || "";
            $(".csrf-token").val(csrfToken);

            $("#viewUsername").text(data.username || "User");
            usernameSekarang = data.username || "";

            tampilkanFoto(data.foto);

            $("#username").val(data.username || "");
            $("#email").val(data.email || "");
            $("#bio").val(data.bio || "");
            $("#gameFavorit").val(data.game_favorit || "");
        }).fail(function () {
            showToast("Gagal memuat profil", "error");
        });
    }

    $(document).ready(function () {
        pasangFotoProfil();
        loadProfile();

        var params = new URLSearchParams(window.location.search);
        if (params.get("success") === "1") {
            showToast("Perubahan berhasil disimpan", "success");
        }
    });

})();

function konfirmasiHapusAkun() {
    var password = prompt("Masukkan password untuk menghapus akun:");
    if (password === null || password.trim() === "") {
        return;
    }

    var yakin = confirm("Yakin ingin menghapus akun secara permanen?");
    if (!yakin) {
        return;
    }

    var form = document.createElement("form");
    form.method = "POST";
    form.action = "delacc.php";

    var input = document.createElement("input");
    input.type = "hidden";
    input.name = "password";
    input.value = password;
    form.appendChild(input);

    var csrfVal = $(".csrf-token").val();
    if (csrfVal) {
        var csrfInput = document.createElement("input");
        csrfInput.type = "hidden";
        csrfInput.name = "csrf";
        csrfInput.value = csrfVal;
        form.appendChild(csrfInput);
    }

    document.body.appendChild(form);
    form.submit();
}
