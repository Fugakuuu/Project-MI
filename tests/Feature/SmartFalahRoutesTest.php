<?php

namespace Tests\Feature;

use App\Models\Pengguna;
use Tests\TestCase;

class SmartFalahRoutesTest extends TestCase
{
    public function test_login_page_renders_react_app(): void
    {
        $response = $this->get('/login');

        $response->assertStatus(200);
        $response->assertSee('data-page="login"', false);
    }

    public function test_admin_pages_open_for_admin_user(): void
    {
        $admin = Pengguna::where('peran', 'admin')->firstOrFail();

        $this->actingAs($admin)->get('/admin')->assertStatus(200)->assertSee('data-page="admin.beranda"', false);
        $this->actingAs($admin)->get('/admin/siswa')->assertStatus(200)->assertSee('data-page="admin.siswa"', false);
        $this->actingAs($admin)->get('/admin/kelas')->assertStatus(200)->assertSee('data-page="admin.kelas"', false);
        $this->actingAs($admin)->get('/admin/pembayaran')->assertStatus(200)->assertSee('data-page="admin.pembayaran"', false);
        $this->actingAs($admin)->get('/admin/riwayat')->assertStatus(200)->assertSee('data-page="admin.riwayat"', false);
        $this->actingAs($admin)->get('/admin/laporan/keuangan')->assertStatus(200)->assertSee('data-page="admin.laporan-keuangan"', false);
        $this->actingAs($admin)->get('/admin/laporan/rekap')->assertStatus(200)->assertSee('data-page="admin.laporan-rekap"', false);
        $this->actingAs($admin)->get('/admin/pengaturan')->assertStatus(200)->assertSee('data-page="admin.pengaturan"', false);
        $this->actingAs($admin)->get('/admin/export?type=bills')->assertStatus(200);
        $this->actingAs($admin)->getJson('/admin?q=Rizky')->assertStatus(200)->assertJsonStructure(['rows', 'pagination']);
        $this->actingAs($admin)->getJson('/admin/riwayat?q=Rizky')->assertStatus(200)->assertJsonStructure(['kpi', 'rows', 'pagination']);
    }

    public function test_parent_pages_open_for_parent_user(): void
    {
        $parent = Pengguna::where('peran', 'parent')->firstOrFail();

        $this->actingAs($parent)->get('/dashboard')->assertStatus(200)->assertSee('data-page="dashboard"', false);
        $this->actingAs($parent)->get('/pembayaran')->assertStatus(200)->assertSee('data-page="pembayaran"', false);
        $this->actingAs($parent)->get('/riwayat')->assertStatus(200)->assertSee('data-page="riwayat"', false);
    }
}
