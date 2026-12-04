<?php

namespace App\Filament\Resources;

use App\Filament\Resources\BillResource\Pages;
use App\Models\Bill;
use App\Models\BillCategory;
use App\Models\Student;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class BillResource extends Resource
{
    protected static ?string $model = Bill::class;
    protected static ?string $navigationIcon = 'heroicon-o-document-text';
    protected static ?string $navigationLabel = 'Tagihan';
    protected static ?string $modelLabel = 'Tagihan';
    protected static ?string $pluralModelLabel = 'Tagihan';
    protected static ?int $navigationSort = 2;

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Select::make('student_id')->label('Siswa')->options(fn () => Student::query()->orderBy('name')->pluck('name', 'id'))->required()->searchable(),
            Forms\Components\Select::make('category_id')->label('Kategori')->options(fn () => BillCategory::query()->orderBy('name')->pluck('name', 'id'))->required(),
            Forms\Components\Select::make('month')->label('Bulan (SPP)')->options(Bill::MONTHS),
            Forms\Components\TextInput::make('year')->label('Tahun')->required()->numeric()->default(now()->year),
            Forms\Components\TextInput::make('amount')->label('Nominal')->required()->numeric()->prefix('Rp'),
            Forms\Components\DatePicker::make('due_date')->label('Jatuh tempo'),
            Forms\Components\Select::make('status')->label('Status')->options(['unpaid' => 'Belum Lunas', 'pending' => 'Menunggu Verifikasi', 'paid' => 'Lunas', 'rejected' => 'Ditolak'])->required()->default('unpaid'),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('due_date', 'asc')->columns([
            Tables\Columns\TextColumn::make('student.name')->label('Siswa')->searchable()->sortable(),
            Tables\Columns\TextColumn::make('category.name')->label('Kategori')->badge(),
            Tables\Columns\TextColumn::make('period_label')->label('Periode'),
            Tables\Columns\TextColumn::make('amount')->label('Nominal')->money('IDR')->sortable(),
            Tables\Columns\TextColumn::make('due_date')->label('Jatuh tempo')->date('d M Y')->sortable(),
            Tables\Columns\TextColumn::make('status_label')->label('Status')->badge()->color(fn (Bill $record) => match ($record->status) { 'paid' => 'success', 'pending' => 'warning', 'rejected' => 'danger', default => 'gray' }),
        ])->filters([
            Tables\Filters\SelectFilter::make('status')->options(['unpaid' => 'Belum Lunas', 'pending' => 'Menunggu Verifikasi', 'paid' => 'Lunas', 'rejected' => 'Ditolak']),
            Tables\Filters\SelectFilter::make('category_id')->label('Kategori')->relationship('category', 'name'),
        ])->actions([
            Tables\Actions\EditAction::make(),
        ])->bulkActions([
            Tables\Actions\BulkActionGroup::make([Tables\Actions\DeleteBulkAction::make()]),
        ]);
    }

    public static function getRelations(): array { return []; }
    public static function getPages(): array
    {
        return ['index' => Pages\ListBills::route('/'), 'create' => Pages\CreateBill::route('/create'), 'edit' => Pages\EditBill::route('/{record}/edit')];
    }
}
