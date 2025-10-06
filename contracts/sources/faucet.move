module contracts::faucet;

// imports
use sui::dynamic_field as df;

// possible errors
const EAlreadyClaimed: u64 = 1;

// value for df
public struct Claimed has store, drop {}

// key for df
public struct Key has copy, drop, store { address: address }

// storage for df
public struct Storage has key {
  id: UID,
}

// init module
fun init(ctx: &mut TxContext) {
  let storage = Storage { id: object::new(ctx) };

  transfer::share_object(storage)
}

// check if already claimed
public fun has_claimed(storage: &Storage, ctx: &mut TxContext): bool {
  let sender = tx_context::sender(ctx);
  let key = Key { address: sender };

  df::exists_<Key>(&storage.id, key)
}

// main method, check if has claimed and claim if not
public fun claim(storage: &mut Storage, ctx: &mut TxContext) {
  let sender = tx_context::sender(ctx);
  let key = Key { address: sender };

  assert!(!df::exists_<Key>(&storage.id, key), EAlreadyClaimed);

  let key = Key { address: sender };

  df::add<Key, Claimed>(&mut storage.id, key, Claimed {});
}

// create private storage
#[test_only]
public fun create(ctx: &mut TxContext): Storage {
  let storage = Storage { id: object::new(ctx) };

  storage
}

// drop storage
#[test_only]
public fun drop(storage: Storage) {
  let Storage { id: id } = storage;

  id.delete();
}
