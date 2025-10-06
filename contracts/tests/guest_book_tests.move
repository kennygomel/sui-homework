#[test_only]
module contracts::guest_book_tests;

// imports
use contracts::guest_book;
use sui::test_scenario as ts;

// constants
const ADDRESS: address = @0x123;
const MAX_NAME_LENGTH: u64 = 24;
const MAX_MESSAGE_LENGTH: u64 = 128;

// helper function to create vector of needed length
fun repeat(byte: u8, n: u64): vector<u8> {
  let mut v = vector::empty<u8>();

  let mut i = 0;

  while (i < n) {
    vector::push_back(&mut v, byte);

    i = i + 1;
  };

  v
}

// init guest book but don't share
fun init_for_tests(scenario: &mut ts::Scenario): guest_book::GuestBook {
  let ctx = ts::ctx(scenario);

  guest_book::create_guest_book(ctx)
}

#[test]
fun add_entry_and_check_ok() {
  let mut scenario = ts::begin(ADDRESS);
  let mut gb = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    b"John Doe",
    b"Hello World!",
    1_725_000_000_000,
    ctx
  );

  assert!(guest_book::len(&gb) == 1, 0);

  let e_ref = guest_book::borrow_entry(&gb, 0);
  let n_ref = guest_book::entry_name_ref(e_ref);
  let m_ref = guest_book::entry_message_ref(e_ref);

  assert!(*vector::borrow(n_ref, 0) == 0x4a, 0);
  assert!(vector::length<u8>(n_ref) == vector::length<u8>(&b"John Doe"), 0);
  assert!(vector::length<u8>(m_ref) == vector::length<u8>(&b"Hello World!"), 0);

  guest_book::drop(gb);

  ts::end(scenario);
}

#[test]
fun check_name_bounds_validation_ok() {
  let mut scenario = ts::begin(ADDRESS);
  let mut gb = init_for_tests(&mut scenario);

  let ctx_a = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    b"J",
    b"Hello World!",
    1_725_000_000_000,
    ctx_a
  );

  let ctx_b = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    repeat(0x41, MAX_NAME_LENGTH),
    b"Hello World!",
    1_725_000_000_000,
    ctx_b
  );

  assert!(guest_book::len(&gb) == 2, 0);

  guest_book::drop(gb);

  ts::end(scenario);
}

#[test, expected_failure(abort_code = guest_book::ENameEmptyOrTooLong)]
fun check_empty_name_validation_fail() {
  let mut scenario = ts::begin(ADDRESS);
  let mut gb = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    b"",
    b"Hello World!",
    1_725_000_000_000,
    ctx
  );

  guest_book::drop(gb);

  ts::end(scenario);
}

#[test, expected_failure(abort_code = guest_book::ENameEmptyOrTooLong)]
fun check_long_name_validation_fail() {
  let mut scenario = ts::begin(ADDRESS);
  let mut gb = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    repeat(0x41, MAX_NAME_LENGTH + 1),
    b"Hello World!",
    1_725_000_000_000,
    ctx
  );

  guest_book::drop(gb);

  ts::end(scenario);
}

#[test]
fun check_message_bounds_validation_ok() {
  let mut scenario = ts::begin(ADDRESS);
  let mut gb = init_for_tests(&mut scenario);

  let ctx_a = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    b"John Doe",
    b"H",
    1_725_000_000_000,
    ctx_a
  );

  let ctx_b = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    b"John Doe",
    repeat(0x41, MAX_MESSAGE_LENGTH),
    1_725_000_000_000,
    ctx_b
  );

  assert!(guest_book::len(&gb) == 2, 0);

  guest_book::drop(gb);

  ts::end(scenario);
}

#[test, expected_failure(abort_code = guest_book::EMessageEmptyOrTooLong)]
fun check_empty_message_validation_fail() {
  let mut scenario = ts::begin(ADDRESS);
  let mut gb = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    b"John Doe",
    b"",
    1_725_000_000_000,
    ctx
  );

  guest_book::drop(gb);

  ts::end(scenario);
}

#[test, expected_failure(abort_code = guest_book::EMessageEmptyOrTooLong)]
fun check_long_message_validation_fail() {
  let mut scenario = ts::begin(ADDRESS);
  let mut gb = init_for_tests(&mut scenario);
  let ctx = ts::ctx(&mut scenario);

  guest_book::add_entry_with_ts(
    &mut gb,
    b"John Doe",
    repeat(0x41, MAX_MESSAGE_LENGTH + 1),
    1_725_000_000_000,
    ctx
  );

  guest_book::drop(gb);

  ts::end(scenario);
}
