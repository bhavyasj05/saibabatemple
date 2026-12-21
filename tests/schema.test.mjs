import test from "node:test";
import assert from "node:assert/strict";
import {contentSchema,saveContentSchema,contactSchema,administratorSchema,loginSchema} from "../lib/schema.ts";
import {defaultContent} from "../lib/content.ts";
test("default website content is valid",()=>assert.ok(contentSchema.safeParse(defaultContent).success));
test("rejects unexpected keys and invalid payment-looking fields",()=>{
  assert.equal(contentSchema.safeParse({...defaultContent,donationUrl:"https://example.com"}).success,false);
});
test("rejects non-Google and insecure map URLs",()=>{
  for(const mapUrl of ["https://example.com/maps","javascript:alert(1)","http://www.google.com/maps","https://www.google.com/search"])assert.equal(contentSchema.safeParse({...defaultContent,mapUrl}).success,false);
  assert.ok(contentSchema.safeParse({...defaultContent,mapUrl:"https://www.google.com/maps/place/Temple"}).success);
});
test("requires nonnegative integer version",()=>{
  assert.equal(saveContentSchema.safeParse({version:-1,content:defaultContent}).success,false);
  assert.ok(saveContentSchema.safeParse({version:0,content:defaultContent}).success);
});
test("rejects malformed media IDs and duplicate gallery items",()=>{
  const picture={imageId:"34191df1-4b76-4b16-a515-e48795347828",title:"Temple",alt:"Temple entrance"};
  assert.equal(contentSchema.safeParse({...defaultContent,gallery:[picture,picture]}).success,false);
  assert.equal(contentSchema.safeParse({...defaultContent,gallery:[{...picture,imageId:"../private"}]}).success,false);
});
test("normalizes email and rejects invalid or oversized enquiries",()=>{
  assert.equal(contactSchema.parse({name:" Devotee ",email:"DEV@Example.com",message:"Please provide the schedule."}).email,"dev@example.com");
  assert.equal(contactSchema.safeParse({name:"Devotee",email:"bad",message:"Please provide the schedule."}).success,false);
  assert.equal(contactSchema.safeParse({name:"Devotee",email:"a@example.com",message:"x".repeat(2001)}).success,false);
});
test("rejects unauthorized role labels and path injection",()=>{
  assert.equal(administratorSchema.safeParse({uid:"user/x",role:"super_admin",active:true}).success,false);
  assert.equal(administratorSchema.safeParse({uid:"abc",role:"owner",active:true}).success,false);
  assert.ok(administratorSchema.safeParse({uid:"abc",role:"content_editor",active:true}).success);
});
test("rejects invalid login payload",()=>assert.equal(loginSchema.safeParse({idToken:"short"}).success,false));
