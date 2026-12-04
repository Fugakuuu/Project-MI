<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class NotifikasiStatusPembayaran extends Notification
{
    use Queueable;

    public function __construct(
        public string $judul,
        public string $isi,
        public string $status,
        public ?int $tagihanId = null,
        public ?string $tautan = null,
    ) {}

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'judul' => $this->judul,
            'isi' => $this->isi,
            'status' => $this->status,
            'tagihan_id' => $this->tagihanId,
            'tautan' => $this->tautan,
        ];
    }
}
