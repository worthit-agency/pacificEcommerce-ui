#!/bin/bash
# Starts the backend for the full browser tests, with a new database and storage folder in a temporary directory.
# The development database and files are never used.
set -euo pipefail

BACKEND_DIR="${BACKEND_DIR:-../pacificEcommerce}"
if [ ! -f "$BACKEND_DIR/vendor/autoload.php" ]; then
  echo "Backend not found in '$BACKEND_DIR', or its dependencies are not installed. Set BACKEND_DIR and run 'composer install' there." >&2
  exit 1
fi

DATA_DIR="$(mktemp -d "${TMPDIR:-/tmp}/pacific-e2e.XXXXXX")"
mkdir -p "$DATA_DIR"/storage/{app/public,framework/cache/data,framework/sessions,framework/views,logs}
touch "$DATA_DIR/database.sqlite"

# These values replace the ones of the .env file. The keys are only for tests
export APP_ENV=testing APP_DEBUG=true
export APP_KEY="base64:dGVzdC1vbmx5LXRlc3Qtb25seS10ZXN0LW9ubHktISE="
export JWT_SECRET="test-only-test-only-test-only-test-only-test-only"
export AUTH_GUARD=api
export DB_CONNECTION=sqlite DB_DATABASE="$DATA_DIR/database.sqlite" DB_URL=
export CACHE_STORE=file SESSION_DRIVER=file QUEUE_CONNECTION=sync MAIL_MAILER=array FILESYSTEM_DISK=local
export LARAVEL_STORAGE_PATH="$DATA_DIR/storage"
export APP_CONFIG_CACHE="$DATA_DIR/config.php"

cd "$BACKEND_DIR"
IN_USE="$(php artisan tinker --execute='echo DB::connection()->getDatabaseName();' | tail -1)"
if [ "$IN_USE" != "$DB_DATABASE" ]; then
  echo "The backend is not using the temporary database. Nothing was written." >&2
  exit 1
fi

php artisan migrate --force --quiet
php artisan db:seed --force --quiet
php artisan db:seed --class=PageSeeder --force --quiet
php artisan tinker --execute='App\Modules\User\Domain\User::firstOrFail()->fill(["email" => "e2e@example.com", "password" => "only-for-e2e-tests"])->save();' > /dev/null

exec php artisan serve --host=127.0.0.1 --port="$API_PORT" --no-reload
