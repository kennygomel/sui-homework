#[test_only]
module contracts::mint_nft_tests;

// imports
use std::string;
use sui::test_scenario as ts;
use contracts::mint_nft;

// constants
const ADDRESS_A: address = @0x123;
const ADDRESS_B: address = @0x234;
const MAX_URL_LENGTH: u64 = 256;
const MAX_NAME_LENGTH: u64 = 64;
const MAX_DESCRIPTION_LENGTH: u64 = 256;


// init registry but don't share
fun init_for_tests(scenario: &mut ts::Scenario): mint_nft::Registry {
  let ctx = ts::ctx(scenario);

  mint_nft::create_registry(ctx)
}

// MINT

#[test]
fun mint_multiple_count_and_iterate_ids_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);

  let ctx_a = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name #1"),
    option::some(string::utf8(b"Some description")),
    ctx_a,
  );

  let ctx_b = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name #2"),
    option::some(string::utf8(b"Some description")),
    ctx_b,
  );

  let ctx_c = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name #3"),
    option::some(string::utf8(b"Some description")),
    ctx_c,
  );

  let cnt = mint_nft::owned_count(&registry, ctx_c);

  assert!(cnt == 3, 0);

  let all = mint_nft::owned_ids(&registry, ctx_c);
  let mut i = 0;

  while (i < cnt) {

    let id_i = mint_nft::owned_id_at(&registry, i, ctx_c);

    assert!(id_i == *vector::borrow(&all, i), 1);

    i = i + 1;

  };

  mint_nft::share(ctx_c, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test]
fun mint_from_different_addresses_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);

  let ctx_a = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name #1"),
    option::some(string::utf8(b"Some description")),
    ctx_a,
  );

  assert!(mint_nft::owned_count(&registry, ctx_a) == 1, 0);

  ts::next_tx(&mut scenario, ADDRESS_B);

  let ctx_b = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name #1"),
    option::some(string::utf8(b"Some description")),
    ctx_b,
  );

  assert!(mint_nft::owned_count(&registry, ctx_b) == 1, 0);

  mint_nft::share(ctx_b, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test, expected_failure(abort_code = mint_nft::EOutOfBounds)]
fun check_owned_id_at_bounds_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name"),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  let _ = mint_nft::owned_id_at(&registry, 1, ctx);

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

// URL

#[test]
fun check_url_bounds_validation_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"h"),
    string::utf8(b"Name"),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  mint_nft::mint(
    &mut registry,
    repeat(0x41, MAX_URL_LENGTH),
    string::utf8(b"Name"),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  assert!(mint_nft::owned_count(&registry, ctx) == 2, 0);

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test, expected_failure(abort_code = mint_nft::EUrlEmptyOrTooLong)]
fun check_empty_url_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b""),
    string::utf8(b"Name"),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test, expected_failure(abort_code = mint_nft::EUrlEmptyOrTooLong)]
fun check_long_url_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    repeat(0x41, MAX_URL_LENGTH + 1),
    string::utf8(b"Name"),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

// NAME

#[test]
fun check_name_bounds_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"J"),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    repeat(0x41, MAX_NAME_LENGTH),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  assert!(mint_nft::owned_count(&registry, ctx) == 2, 0);

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test, expected_failure(abort_code = mint_nft::ENameEmptyOrTooLong)]
fun check_empty_name_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b""),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test, expected_failure(abort_code = mint_nft::ENameEmptyOrTooLong)]
fun check_long_name_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    repeat(0x41, MAX_NAME_LENGTH + 1),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

// DESCRIPTION

#[test]
fun check_existing_description_validation_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name"),
    option::some(string::utf8(b"Some description")),
    ctx,
  );

  assert!(mint_nft::owned_count(&registry, ctx) == 1, 0);

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test]
fun check_description_bounds_validation_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name"),
    option::some(string::utf8(b"S")),
    ctx,
  );

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name"),
    option::some(repeat(0x41, MAX_DESCRIPTION_LENGTH)),
    ctx,
  );

  assert!(mint_nft::owned_count(&registry, ctx) == 2, 0);

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test]
fun check_without_description_validation_ok() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name"),
    option::none<string::String>(),
    ctx
  );

  let n = mint_nft::owned_count(&registry, ctx);

  assert!(n == 1, 0);

  let ids = mint_nft::owned_ids(&registry, ctx);

  assert!(vector::length(&ids) == 1, 1);

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test, expected_failure(abort_code = mint_nft::EDescriptionTooLong)]
fun check_empty_description_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name"),
    option::some(string::utf8(b"")),
    ctx,
  );

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

#[test, expected_failure(abort_code = mint_nft::EDescriptionTooLong)]
fun check_long_description_validation_fail() {
  let mut scenario = ts::begin(ADDRESS_A);
  let mut registry = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  mint_nft::mint(
    &mut registry,
    string::utf8(b"https://example.com/image.png"),
    string::utf8(b"Name"),
    option::some(repeat(0x41, MAX_DESCRIPTION_LENGTH + 1)),
    ctx,
  );

  mint_nft::share(ctx, registry); // todo: replace with drop when function will be implemented

  ts::end(scenario);
}

// helpers

fun repeat(byte: u8, n: u64): string::String {
  let mut v = vector::empty<u8>();
  let mut i = 0;

  while (i < n) {

    vector::push_back(&mut v, byte);

    i = i + 1;

  };

  string::utf8(v)
}
