module contracts::mint_nft;

// import
use std::string;
use sui::event;
use sui::table;

// possible errors
const EUrlEmptyOrTooLong: u64 = 1;
const ENameEmptyOrTooLong: u64 = 2;
const EDescriptionTooLong: u64 = 3;
const EOutOfBounds: u64 = 4;

// constants
const MAX_URL_LENGTH: u64 = 256;
const MAX_NAME_LENGTH: u64 = 64;
const MAX_DESCRIPTION_LENGTH: u64 = 256;

// nft object
public struct NFT has key, store {
  id: UID,
  name: string::String,
  url: string::String,
  description: Option<string::String>,
}

// nft registry
// todo: remove store ability when drop function will be implemented
public struct Registry has key, store {
  id: UID,
  by_owner: table::Table<address, vector<ID>>,
}

// nft minted event
public struct NFTMinted has copy, drop {
  owner: address,
  object_id: ID,
  name: string::String,
  url: string::String,
  description: Option<string::String>,
}

// init module
fun init(ctx: &mut TxContext) {
  let reg = Registry {
    id: object::new(ctx),
    by_owner: table::new<address, vector<ID>>(ctx),
  };

  transfer::share_object(reg);
}

// mint NFT
#[allow(lint(self_transfer))]
public fun mint(
  registry: &mut Registry,
  url: string::String,
  name: string::String,
  description: Option<string::String>,
  ctx: &mut TxContext
) {
  assert!(string::length(&url)  > 0 && string::length(&url)  <= MAX_URL_LENGTH, EUrlEmptyOrTooLong);
  assert!(string::length(&name) > 0 && string::length(&name) <= MAX_NAME_LENGTH, ENameEmptyOrTooLong);

  if (option::is_some(&description)) {
    let desc_ref = option::borrow(&description);
    let len = string::length(desc_ref);

    assert!(len > 0 && len <= MAX_DESCRIPTION_LENGTH, EDescriptionTooLong);
  };

  let nft = NFT {
    id: object::new(ctx),
    name,
    url,
    description,
  };
  let owner = tx_context::sender(ctx);
  let oid: ID = object::id(&nft);

  if (!table::contains(&registry.by_owner, owner)) {
    table::add(&mut registry.by_owner, owner, vector::empty<ID>());
  };

  let ids_ref = table::borrow_mut(&mut registry.by_owner, owner);

  vector::push_back<ID>(ids_ref, oid);

  event::emit(NFTMinted {
    owner,
    object_id: oid,
    url: string_clone(&nft.url),
    name: string_clone(&nft.name),
    description: opt_string_clone(&nft.description),
  });

  transfer::public_transfer(nft, owner);
}

// count minted nft by sender
public fun owned_count(registry: &Registry, ctx: &mut TxContext): u64 {
  let owner = tx_context::sender(ctx);

  if (!table::contains(&registry.by_owner, owner)) {
    0
  } else {
    let ids_ref = table::borrow(&registry.by_owner, owner);

    vector::length(ids_ref)
  }
}

// get NFT by index
public fun owned_id_at(registry: &Registry, i: u64, ctx: &mut TxContext): ID {
  let n = owned_count(registry, ctx);

  assert!(i < n, EOutOfBounds);

  let owner = tx_context::sender(ctx);
  let ids_ref = table::borrow(&registry.by_owner, owner);

  *vector::borrow(ids_ref, i)
}

// get ids of minted NFTs
public fun owned_ids(registry: &Registry, ctx: &mut TxContext): vector<ID> {
  let owner = tx_context::sender(ctx);

  if (!table::contains(&registry.by_owner, owner)) {
    return vector::empty<ID>()
  };

  let src = table::borrow(&registry.by_owner, owner);
  let len = vector::length(src);
  let mut out = vector::empty<ID>();
  let mut i = 0;

  while (i < len) {
    vector::push_back(&mut out, *vector::borrow(src, i));

    i = i + 1;
  };

  out
}

// helpers

// clone string
fun string_clone(s: &string::String): string::String {
  let bytes_ref = string::as_bytes(s);
  let mut out = vector::empty<u8>();
  let len = vector::length(bytes_ref);
  let mut i = 0;

  while (i < len) {

    vector::push_back(&mut out, *vector::borrow(bytes_ref, i));

    i = i + 1;

  };

  string::utf8(out)
}

// clone optional string
fun opt_string_clone(opt: &Option<string::String>): Option<string::String> {
  if (option::is_some(opt)) {
    option::some(string_clone(option::borrow(opt)))
  } else {
    option::none<string::String>()
  }
}

// create private registry
#[test_only]
public fun create_registry(ctx: &mut TxContext): Registry {
  let registry = Registry {
    id: object::new(ctx),
    by_owner: table::new<address, vector<ID>>(ctx),
  };

  registry
}

// share storage, instead of drop
// todo: find out how to drop
#[test_only]
public fun share(ctx: &mut TxContext, registry: Registry) {
  let owner = tx_context::sender(ctx);

  transfer::public_transfer(registry, owner);
}

